import { Injectable, Logger } from '@nestjs/common';
import { ContentResourceType } from '@prisma/client';
import { TtlCache } from '../common/cache/ttl-cache';
import { PrismaService } from '../prisma/prisma.service';
import { RATE_LIMITS, RateLimitService } from '../security/rate-limit.service';
import type { ClientContext } from '../common/decorators/client-context.decorator';
import { ContentfulClient, type ContentfulItem } from './contentful.client';

const PAGE_SIZE = 100;
const INCLUDE_DEPTH = 4;
const CACHE_TTL_MS = 60 * 60_000;
const REVISION_TTL_MS = 5_000;
const CACHE_STATE_ID = 1;
const DELETED_CHANGES_LIMIT = 500;
const ENTRY_KEY_PREFIX = 'entry:';
const JSON_PATH_MARKER = '#';
const isEmptyValue = (value: unknown) => value === undefined || value === null || value === '';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const UNSAFE_PATH_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const readPath = (value: unknown, path: string): unknown => {
  let node: unknown = value;
  for (const key of path.split('.')) {
    if (UNSAFE_PATH_KEYS.has(key)) return undefined;
    if (!isRecord(node) && !Array.isArray(node)) return undefined;
    if (!Array.isArray(node) && !Object.hasOwn(node, key)) return undefined;
    node = (node as Record<string, unknown>)[key];
  }
  return node;
};

interface ContentfulPage {
  total: number;
  items: ContentfulItem[];
  includes?: { Entry?: ContentfulItem[]; Asset?: ContentfulItem[] };
}

export interface ContentEntriesResponse {
  locales: { en: string; uk: string };
  items: ContentfulItem[];
  includes: { entries: ContentfulItem[]; assets: ContentfulItem[] };
}

const pickSys = ({ sys, fields }: ContentfulItem): ContentfulItem => ({
  sys: {
    id: sys.id,
    type: sys.type,
    createdAt: sys.createdAt,
    updatedAt: sys.updatedAt,
    ...(sys.contentType ? { contentType: sys.contentType } : {}),
  },
  fields: fields ?? {},
});

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);
  private readonly cache = new TtlCache<ContentEntriesResponse>(CACHE_TTL_MS, 100);
  private readonly revision = new TtlCache<number>(REVISION_TTL_MS, 1);

  constructor(
    private readonly contentful: ContentfulClient,
    private readonly prisma: PrismaService,
    private readonly rateLimit?: RateLimitService,
  ) {}

  async getEntries(
    types: readonly string[],
    client: ClientContext = {},
  ): Promise<ContentEntriesResponse> {
    const revision = await this.revision.get('current', () => this.readRevision());
    return this.cache.get(`${revision}:${types.join(',')}`, async () => {
      if (client.ipAddress) {
        await this.rateLimit?.consume(
          `content:miss:ip:${client.ipAddress}`,
          RATE_LIMITS.contentMissPerIp,
        );
      }
      return this.load('delivery', types);
    });
  }

  async getPreviewEntries(types: readonly string[]): Promise<ContentEntriesResponse> {
    const [response, deleted] = await Promise.all([
      this.load('preview', types),
      this.prisma.contentChange.findMany({
        where: { resourceType: ContentResourceType.ENTRY, isDeleted: true },
        select: { resourceId: true },
        take: DELETED_CHANGES_LIMIT,
      }),
    ]);
    if (deleted.length === 0) return response;
    const hidden = new Set(deleted.map((change) => change.resourceId));
    const isVisible = (item: ContentfulItem) => !hidden.has(item.sys.id);
    return {
      ...response,
      items: response.items.filter(isVisible),
      includes: { ...response.includes, entries: response.includes.entries.filter(isVisible) },
    };
  }

  async invalidate() {
    try {
      await this.prisma.contentCacheState.upsert({
        where: { id: CACHE_STATE_ID },
        create: { id: CACHE_STATE_ID, revision: 1 },
        update: { revision: { increment: 1 } },
      });
    } catch (error) {
      this.logger.error('Failed to bump the content revision', error as Error);
    }
    this.revision.clear();
    this.cache.clear();
  }

  private async readRevision() {
    try {
      const state = await this.prisma.contentCacheState.findUnique({
        where: { id: CACHE_STATE_ID },
      });
      return state?.revision ?? 0;
    } catch (error) {
      this.logger.warn(`Content revision is unavailable: ${String(error)}`);
      return -1;
    }
  }

  private async load(
    api: 'delivery' | 'preview',
    types: readonly string[],
  ): Promise<ContentEntriesResponse> {
    const items: ContentfulItem[] = [];
    const entries = new Map<string, ContentfulItem>();
    const assets = new Map<string, ContentfulItem>();

    for (const type of types) {
      for (let skip = 0; ; skip += PAGE_SIZE) {
        const page = await this.fetchPage(api, type, skip);
        items.push(...page.items.map(pickSys));
        page.includes?.Entry?.forEach((entry) => entries.set(entry.sys.id, pickSys(entry)));
        page.includes?.Asset?.forEach((asset) => assets.set(asset.sys.id, pickSys(asset)));
        if (skip + PAGE_SIZE >= page.total) break;
      }
    }

    const response: ContentEntriesResponse = {
      locales: this.contentful.config.locales,
      items,
      includes: { entries: [...entries.values()], assets: [...assets.values()] },
    };
    await this.mergeDbTranslations([...response.items, ...response.includes.entries]);
    return response;
  }

  private async mergeDbTranslations(entries: ContentfulItem[]) {
    if (entries.length === 0) return;
    const codes = this.contentful.config.locales as Record<string, string>;
    const byId = new Map(entries.map((entry) => [entry.sys.id, entry]));

    let rows: { resourceKey: string; locale: string; path: string; value: unknown }[];
    try {
      rows = await this.prisma.contentTranslation.findMany({
        where: {
          resourceKey: { in: entries.map((entry) => `${ENTRY_KEY_PREFIX}${entry.sys.id}`) },
        },
        select: { resourceKey: true, locale: true, path: true, value: true },
      });
    } catch (error) {
      this.logger.warn(`Content translations unavailable: ${String(error)}`);
      return;
    }

    for (const row of rows) {
      if (isEmptyValue(row.value)) continue;
      const code = codes[row.locale];
      if (!code) continue;
      const entry = byId.get(row.resourceKey.slice(ENTRY_KEY_PREFIX.length));
      const fields = entry?.fields as Record<string, Record<string, unknown>> | undefined;
      if (!fields) continue;
      const [fieldId, jsonPath] = row.path.split(JSON_PATH_MARKER);
      if (!fieldId || UNSAFE_PATH_KEYS.has(fieldId)) continue;
      if (jsonPath === undefined) {
        const field = (fields[fieldId] ??= {});
        if (isEmptyValue(field[code])) field[code] = row.value;
        continue;
      }
      const json = fields[fieldId]?.[codes.en];
      if (!isRecord(json)) continue;
      const map = readPath(json, jsonPath);
      if (!isRecord(map)) continue;
      if (isEmptyValue(map[code])) map[code] = row.value;
    }
  }

  private async fetchPage(
    api: 'delivery' | 'preview',
    type: string,
    skip: number,
  ): Promise<ContentfulPage> {
    try {
      return await this.contentful.request<ContentfulPage>(api, '/entries', {
        query: {
          content_type: type,
          locale: '*',
          include: String(INCLUDE_DEPTH),
          limit: String(PAGE_SIZE),
          skip: String(skip),
          order: 'sys.createdAt',
        },
      });
    } catch (error) {
      throw this.contentful.toHttpError(error, `Entries of ${type}`);
    }
  }
}
