import { setTimeout as sleep } from 'node:timers/promises';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ContentResourceType, Prisma, type ContentChange } from '@prisma/client';
import {
  AdminPermission,
  CONTENT_EDITOR_LIMITS,
  type ContentAssetDto,
  type ContentAssetMimeType,
  type ContentChangeDto,
  type ContentEntryDto,
  type ContentFields,
  type ContentReferenceDto,
  type PublishContentResultDto,
  type RecordResource,
} from '@viratec/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../security/audit.service';
import { detectImageType } from '../security/avatar-image';
import type { ClientContext } from '../common/decorators/client-context.decorator';
import type { AuthenticatedUser } from '../security/authenticated-user';
import { AutoTranslateService } from './auto-translate.service';
import { ContentService } from './content.service';
import { ContentfulClient, ContentfulRequestError } from './contentful.client';
import { RevisionsService } from './revisions.service';
import {
  RecordEditorService,
  RecordPublishError,
  recordResourceOfChange,
} from './record-editor.service';
import { recordEditDenied } from './record-edit.guard';
import type {
  CreateContentEntryDto,
  RestoreContentRevisionDto,
  PublishContentDto,
  SaveContentEntryDto,
  UploadContentAssetDto,
} from './dto/content-editor.dto';

const PROCESS_ATTEMPTS = 20;
const PROCESS_DELAY_MS = 500;
const REFERENCES_LIMIT = 20;
const CHANGES_LIST_LIMIT = 500;
const DATA_URL_PATTERN = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/]+={0,2})$/;
const FIELD_ID_PATTERN = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;

interface CmaSys {
  id: string;
  version: number;
  publishedVersion?: number;
  updatedAt: string;
  contentType?: { sys: { id: string } };
}

interface CmaResource {
  sys: CmaSys;
  fields?: ContentFields;
}

interface CmaAsset extends CmaResource {
  fields?: ContentFields & {
    file?: Record<string, { url?: string; contentType?: string; fileName?: string }>;
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const sameValue = (left: unknown, right: unknown) =>
  JSON.stringify(left ?? null) === JSON.stringify(right ?? null);

const REVISION_RECORDS: Partial<Record<RestoreContentRevisionDto['resourceType'], RecordResource>> =
  {
    PROJECT: 'project',
    EVENT: 'event',
    PUBLICATION: 'publication',
  };

const publishOrder = (change: ContentChange) => {
  if (recordResourceOfChange(change)) return 3;
  return change.resourceType === ContentResourceType.ASSET ? 0 : change.isNew ? 1 : 2;
};

@Injectable()
export class ContentEditorService {
  private publishing = false;

  constructor(
    private readonly contentful: ContentfulClient,
    private readonly content: ContentService,
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly records: RecordEditorService,
    private readonly revisions: RevisionsService,
    private readonly autoTranslate: AutoTranslateService,
  ) {}

  private get locales() {
    return this.contentful.config.locales;
  }

  private async cma<T>(subject: string, run: () => Promise<T>): Promise<T> {
    try {
      return await run();
    } catch (error) {
      const httpError = this.contentful.toHttpError(error, subject);
      if (
        error instanceof ContentfulRequestError &&
        (error.status === 401 || error.status === 403)
      ) {
        throw new ServiceUnavailableException({
          message: 'Contentful rejected the server access token. Update it in the server settings.',
          code: 'CONTENT_ACCESS_REJECTED',
        });
      }
      throw httpError;
    }
  }

  private validateFields(fields: unknown): ContentFields {
    if (!isRecord(fields)) throw new BadRequestException('Fields must be an object');
    const allowedLocales = new Set(Object.values(this.locales));
    for (const [fieldId, values] of Object.entries(fields)) {
      if (!FIELD_ID_PATTERN.test(fieldId) || !isRecord(values)) {
        throw new BadRequestException(`Field ${fieldId} is malformed`);
      }
      const unknownLocale = Object.keys(values).find((locale) => !allowedLocales.has(locale));
      if (unknownLocale) {
        throw new BadRequestException(`Field ${fieldId} has an unknown locale ${unknownLocale}`);
      }
    }
    if (Buffer.byteLength(JSON.stringify(fields)) > CONTENT_EDITOR_LIMITS.maxFieldsBytes) {
      throw new BadRequestException('The entry is too large');
    }
    return fields as ContentFields;
  }

  private toEntry(resource: CmaResource): ContentEntryDto {
    return {
      id: resource.sys.id,
      contentTypeId: resource.sys.contentType?.sys.id ?? '',
      version: resource.sys.version,
      publishedVersion: resource.sys.publishedVersion ?? null,
      updatedAt: resource.sys.updatedAt,
      fields: resource.fields ?? {},
      locales: this.locales,
    };
  }

  private async trackChange(
    actor: AuthenticatedUser,
    resourceType: ContentResourceType,
    resourceId: string,
    data: { contentTypeId?: string; label?: string; isNew?: boolean; fieldIds: string[] },
  ) {
    const run = () =>
      this.prisma.$transaction(async (tx) => {
        const [existing] = await tx.$queryRaw<{ fieldIds: string[] }[]>`
          SELECT "fieldIds" FROM "content_changes"
          WHERE "resourceType" = ${resourceType}::"ContentResourceType"
            AND "resourceId" = ${resourceId}
          FOR UPDATE
        `;
        const fieldIds = [...new Set([...(existing?.fieldIds ?? []), ...data.fieldIds])];
        await tx.contentChange.upsert({
          where: { resourceType_resourceId: { resourceType, resourceId } },
          create: {
            resourceType,
            resourceId,
            contentTypeId: data.contentTypeId ?? null,
            label: data.label ?? null,
            isNew: data.isNew ?? false,
            fieldIds,
            actorId: actor.id,
          },
          update: {
            fieldIds,
            actorId: actor.id,
            ...(data.label ? { label: data.label } : {}),
          },
        });
      });

    try {
      await run();
    } catch (error: unknown) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        await run();
        return;
      }
      throw error;
    }
  }

  getEntry(id: string): Promise<ContentEntryDto> {
    return this.cma(`Entry ${id}`, async () =>
      this.toEntry(await this.contentful.request<CmaResource>('management', `/entries/${id}`)),
    );
  }

  getReferences(id: string): Promise<ContentReferenceDto[]> {
    return this.cma(`References of ${id}`, async () => {
      const page = await this.contentful.request<{ items: CmaResource[] }>(
        'management',
        '/entries',
        { query: { links_to_entry: id, limit: String(REFERENCES_LIMIT) } },
      );
      return page.items.map((item) => ({
        id: item.sys.id,
        contentTypeId: item.sys.contentType?.sys.id ?? '',
        fields: item.fields ?? {},
      }));
    });
  }

  async saveEntry(
    actor: AuthenticatedUser,
    id: string,
    dto: SaveContentEntryDto,
    client: ClientContext,
  ): Promise<ContentEntryDto> {
    const fields = this.validateFields(dto.fields);
    const current = await this.cma(`Entry ${id}`, () =>
      this.contentful.request<CmaResource>('management', `/entries/${id}`),
    );
    if (current.sys.version !== dto.version) {
      throw this.contentful.toHttpError(new ContentfulRequestError(409, 'version'), `Entry ${id}`);
    }
    const previous = current.fields ?? {};
    const fieldIds = [...new Set([...Object.keys(previous), ...Object.keys(fields)])].filter(
      (fieldId) => !sameValue(previous[fieldId], fields[fieldId]),
    );
    if (fieldIds.length === 0) return this.toEntry(current);

    const saved = await this.cma(`Entry ${id}`, () =>
      this.contentful.request<CmaResource>('management', `/entries/${id}`, {
        method: 'PUT',
        version: dto.version,
        body: { fields },
      }),
    );
    const contentTypeId = saved.sys.contentType?.sys.id;
    await this.trackChange(actor, ContentResourceType.ENTRY, id, {
      contentTypeId,
      label: dto.label,
      fieldIds,
    });
    await this.audit.record({
      action: 'content.entry_saved',
      actorId: actor.id,
      targetType: 'contentEntry',
      targetId: id,
      metadata: JSON.parse(
        JSON.stringify({
          contentTypeId: contentTypeId ?? null,
          fieldIds,
          before: Object.fromEntries(
            fieldIds.map((fieldId) => [fieldId, previous[fieldId] ?? null]),
          ),
          after: Object.fromEntries(fieldIds.map((fieldId) => [fieldId, fields[fieldId] ?? null])),
        }),
      ) as Prisma.InputJsonObject,
      client,
    });
    return this.toEntry(saved);
  }

  async createEntry(
    actor: AuthenticatedUser,
    dto: CreateContentEntryDto,
    client: ClientContext,
  ): Promise<ContentEntryDto> {
    const fields = this.validateFields(dto.fields);
    const entry = await this.cma(`New ${dto.contentTypeId}`, () =>
      this.contentful.request<CmaResource>('management', '/entries', {
        method: 'POST',
        contentTypeId: dto.contentTypeId,
        body: { fields },
      }),
    );
    await this.trackChange(actor, ContentResourceType.ENTRY, entry.sys.id, {
      contentTypeId: dto.contentTypeId,
      label: dto.label,
      isNew: true,
      fieldIds: Object.keys(fields),
    });
    await this.audit.record({
      action: 'content.entry_created',
      actorId: actor.id,
      targetType: 'contentEntry',
      targetId: entry.sys.id,
      metadata: { contentTypeId: dto.contentTypeId },
      client,
    });
    return this.toEntry(entry);
  }

  async deleteEntry(
    actor: AuthenticatedUser,
    id: string,
    label: string | undefined,
    client: ClientContext,
  ) {
    const path = `/entries/${id}`;
    const current = await this.cma(`Entry ${id}`, () =>
      this.contentful.request<CmaResource>('management', path),
    );
    const where = {
      resourceType_resourceId: { resourceType: ContentResourceType.ENTRY, resourceId: id },
    };
    if (current.sys.publishedVersion) {
      await this.prisma.contentChange.upsert({
        where,
        create: {
          resourceType: ContentResourceType.ENTRY,
          resourceId: id,
          contentTypeId: current.sys.contentType?.sys.id ?? null,
          label: label ?? null,
          isDeleted: true,
          actorId: actor.id,
        },
        update: { isDeleted: true, actorId: actor.id, ...(label ? { label } : {}) },
      });
    } else {
      await this.cma(label ?? id, () => this.unpublishAndArchive(path, current));
      await this.prisma.contentChange.deleteMany({
        where: { resourceType: ContentResourceType.ENTRY, resourceId: id },
      });
    }
    await this.audit.record({
      action: 'content.entry_deleted',
      actorId: actor.id,
      targetType: 'contentEntry',
      targetId: id,
      metadata: {
        contentTypeId: current.sys.contentType?.sys.id ?? null,
        label: label ?? null,
        wasPublished: Boolean(current.sys.publishedVersion),
      },
      client,
    });
    return { success: true };
  }

  getAsset(id: string): Promise<ContentAssetDto> {
    return this.cma(`Image ${id}`, async () => {
      const asset = await this.contentful.request<CmaAsset>('management', `/assets/${id}`);
      const locale = this.locales.en;
      const title = asset.fields?.title?.[locale];
      return {
        id: asset.sys.id,
        url: asset.fields?.file?.[locale]?.url ? `https:${asset.fields.file[locale].url}` : '',
        title: typeof title === 'string' ? title : '',
      };
    });
  }

  async uploadAsset(
    actor: AuthenticatedUser,
    dto: UploadContentAssetDto,
    client: ClientContext,
  ): Promise<ContentAssetDto> {
    const match = DATA_URL_PATTERN.exec(dto.data);
    const mimeType = match?.[1];
    const isAllowed = (value: string | undefined): value is ContentAssetMimeType =>
      CONTENT_EDITOR_LIMITS.assetMimeTypes.some((allowed) => allowed === value);
    if (!match?.[2] || !isAllowed(mimeType)) {
      throw new BadRequestException('Upload a PNG, JPEG, or WebP image');
    }
    const binary = Buffer.from(match[2], 'base64');
    if (binary.length === 0 || binary.length > CONTENT_EDITOR_LIMITS.maxAssetBytes) {
      throw new BadRequestException('The image is too large');
    }
    const detectedMime = detectImageType(binary);
    if (!detectedMime || detectedMime !== mimeType) {
      throw new BadRequestException('Upload a valid PNG, JPEG, or WebP image');
    }

    const locale = this.locales.en;
    const asset = await this.cma('Image upload', async () => {
      const upload = await this.contentful.request<{ sys: { id: string } }>('upload', '/uploads', {
        method: 'POST',
        binary,
      });
      const created = await this.contentful.request<CmaAsset>('management', '/assets', {
        method: 'POST',
        body: {
          fields: {
            title: { [locale]: dto.title },
            file: {
              [locale]: {
                contentType: mimeType,
                fileName: dto.fileName,
                uploadFrom: { sys: { type: 'Link', linkType: 'Upload', id: upload.sys.id } },
              },
            },
          },
        },
      });
      await this.contentful.request(
        'management',
        `/assets/${created.sys.id}/files/${locale}/process`,
        {
          method: 'PUT',
          version: created.sys.version,
        },
      );
      for (let attempt = 0; attempt < PROCESS_ATTEMPTS; attempt += 1) {
        const current = await this.contentful.request<CmaAsset>(
          'management',
          `/assets/${created.sys.id}`,
        );
        if (current.fields?.file?.[locale]?.url) return current;
        await sleep(PROCESS_DELAY_MS);
      }
      throw new UnprocessableEntityException('The image could not be processed');
    });

    await this.trackChange(actor, ContentResourceType.ASSET, asset.sys.id, {
      label: dto.title,
      isNew: true,
      fieldIds: ['file'],
    });
    await this.audit.record({
      action: 'content.asset_uploaded',
      actorId: actor.id,
      targetType: 'contentAsset',
      targetId: asset.sys.id,
      metadata: { fileName: dto.fileName, bytes: binary.length },
      client,
    });
    return {
      id: asset.sys.id,
      url: `https:${asset.fields?.file?.[locale]?.url ?? ''}`,
      title: dto.title,
    };
  }

  async listChanges(): Promise<ContentChangeDto[]> {
    const changes = await this.prisma.contentChange.findMany({
      orderBy: { updatedAt: 'desc' },
      take: CHANGES_LIST_LIMIT,
      include: { actor: { select: { id: true, name: true } } },
    });
    return changes.map((change) => ({
      id: change.id,
      resourceType: change.resourceType,
      resourceId: change.resourceId,
      contentTypeId: change.contentTypeId,
      label: change.label,
      isNew: change.isNew,
      isDeleted: change.isDeleted,
      fieldIds: change.fieldIds,
      actor: change.actor,
      updatedAt: change.updatedAt.toISOString(),
    }));
  }

  private assertCanDiscard(actor: AuthenticatedUser, resourceType: ContentResourceType) {
    const permissions = actor.permissions ?? [];
    if (resourceType === ContentResourceType.ASSET) {
      if (!permissions.includes(AdminPermission.MEDIA_MANAGE)) throw recordEditDenied();
      return;
    }
    if (resourceType === ContentResourceType.EVENT) {
      if (
        !permissions.includes(AdminPermission.CONTENT_EDIT) &&
        !permissions.includes(AdminPermission.EVENTS_MANAGE)
      ) {
        throw recordEditDenied();
      }
      return;
    }
    if (!permissions.includes(AdminPermission.CONTENT_EDIT)) throw recordEditDenied();
  }

  async discardChange(actor: AuthenticatedUser, changeId: string, client: ClientContext) {
    const change = await this.prisma.contentChange.findUnique({ where: { id: changeId } });
    if (!change) throw new NotFoundException('The change was not found');
    this.assertCanDiscard(actor, change.resourceType);
    const isAsset = change.resourceType === ContentResourceType.ASSET;
    const recordResource = recordResourceOfChange(change);
    const path = `/${isAsset ? 'assets' : 'entries'}/${change.resourceId}`;

    await this.cma(change.label ?? change.resourceId, async () => {
      if (recordResource) return;
      const current = await this.contentful
        .request<CmaResource>('management', path)
        .catch((error: unknown) => {
          if (error instanceof ContentfulRequestError && error.status === 404) return undefined;
          throw error;
        });
      if (!current) return;
      if (!current.sys.publishedVersion) {
        await this.contentful.request('management', path, {
          method: 'DELETE',
          version: current.sys.version,
        });
        return;
      }
      const published = await this.contentful.request<CmaResource>('delivery', path, {
        query: { locale: '*' },
      });
      await this.contentful.request('management', path, {
        method: 'PUT',
        version: current.sys.version,
        body: { fields: published.fields ?? {} },
      });
    });

    await this.prisma.contentChange.deleteMany({ where: { id: change.id } });
    await this.audit.record({
      action: 'content.change_discarded',
      actorId: actor.id,
      targetType: recordResource ?? (isAsset ? 'contentAsset' : 'contentEntry'),
      targetId: change.resourceId,
      metadata: { label: change.label, fieldIds: change.fieldIds },
      client,
    });
    return { success: true };
  }

  listRevisions(resourceType: ContentResourceType, resourceId: string) {
    return this.revisions.list(resourceType, resourceId);
  }

  async restoreRevision(
    actor: AuthenticatedUser,
    dto: RestoreContentRevisionDto,
    client: ClientContext,
  ) {
    const permissions = actor.permissions ?? [];
    const canRestore =
      dto.resourceType === 'EVENT'
        ? permissions.includes(AdminPermission.CONTENT_EDIT) ||
          permissions.includes(AdminPermission.EVENTS_MANAGE)
        : permissions.includes(AdminPermission.CONTENT_EDIT);
    if (!canRestore) throw recordEditDenied();
    const resourceType = ContentResourceType[dto.resourceType];
    const data = await this.revisions.find(resourceType, dto.resourceId, dto.revisionId);
    const resource = REVISION_RECORDS[dto.resourceType];
    if (resource) {
      const current = await this.records.getRecord(resource, dto.resourceId);
      await this.records.saveRecord(
        actor,
        resource,
        dto.resourceId,
        { data, baseUpdatedAt: current.updatedAt, label: dto.label },
        client,
      );
      return { success: true };
    }
    const current = await this.getEntry(dto.resourceId);
    await this.saveEntry(
      actor,
      dto.resourceId,
      { version: current.version, fields: this.validateFields(data), label: dto.label },
      client,
    );
    return { success: true };
  }

  private async unpublishAndArchive(path: string, current: CmaResource) {
    let version = current.sys.version;
    if (current.sys.publishedVersion) {
      const unpublished = await this.contentful.request<CmaResource>(
        'management',
        `${path}/published`,
        { method: 'DELETE', version },
      );
      version = unpublished.sys.version;
    }
    await this.contentful.request('management', `${path}/archived`, { method: 'PUT', version });
  }

  async publish(
    actor: AuthenticatedUser,
    dto: PublishContentDto,
    client: ClientContext,
  ): Promise<PublishContentResultDto> {
    if (this.publishing) {
      throw new ConflictException({
        message: 'A publish operation is already in progress',
        code: 'PUBLISH_IN_PROGRESS',
      });
    }
    this.publishing = true;
    try {
      const changes = await this.prisma.contentChange.findMany({
        where: dto.changeIds ? { id: { in: dto.changeIds } } : undefined,
        orderBy: { createdAt: 'asc' },
        take: CONTENT_EDITOR_LIMITS.maxPublishBatch,
      });
      const ordered = [...changes].sort((a, b) => publishOrder(a) - publishOrder(b));
      const result: PublishContentResultDto = { published: [], failed: [], untranslated: [] };
      let spaceLocales: unknown;

      for (const change of ordered) {
        const path = `/${change.resourceType === ContentResourceType.ASSET ? 'assets' : 'entries'}/${change.resourceId}`;
        try {
          const recordResource = recordResourceOfChange(change);
          if (recordResource) {
            const translated = change.isDeleted
              ? null
              : await this.autoTranslate.translateRecord(
                  recordResource,
                  change.resourceId,
                  isRecord(change.draft) ? change.draft : {},
                  actor.id,
                  { deferRemember: true },
                );
            if (translated?.failed) result.untranslated.push(change.id);
            await this.records.applyChange(
              translated?.changed
                ? { ...change, draft: translated.value as Prisma.JsonObject }
                : change,
            );
            await translated?.commit?.();
            if (!change.isDeleted) {
              const record = await this.records
                .getRecord(recordResource, change.resourceId)
                .catch(() => null);
              await this.revisions.record(change, record?.published, actor.id);
            }
            result.published.push(change.id);
            continue;
          }
          let current = await this.contentful.request<CmaResource>('management', path);
          if (change.isDeleted) {
            await this.unpublishAndArchive(path, current);
            await this.prisma.contentChange.deleteMany({ where: { id: change.id } });
            result.published.push(change.id);
            continue;
          }
          let commitTranslation: (() => Promise<void>) | undefined;
          const contentTypeId = current.sys.contentType?.sys.id;
          if (change.resourceType === ContentResourceType.ENTRY && contentTypeId) {
            spaceLocales ??= await this.contentful.request<unknown>('management', '/locales');
            const contentType = await this.contentful.request<unknown>(
              'management',
              `/content_types/${contentTypeId}`,
            );
            const translated = await this.autoTranslate.translateEntry(
              change.resourceId,
              contentType,
              spaceLocales,
              this.locales,
              current.fields ?? {},
              actor.id,
              { deferRemember: true },
            );
            if (translated.failed) result.untranslated.push(change.id);
            commitTranslation = translated.commit;
            if (translated.changed) {
              current = await this.contentful.request<CmaResource>('management', path, {
                method: 'PUT',
                version: current.sys.version,
                body: { fields: translated.value },
              });
            }
          }
          await this.contentful.request('management', `${path}/published`, {
            method: 'PUT',
            version: current.sys.version,
          });
          await commitTranslation?.();
          if (change.resourceType === ContentResourceType.ENTRY) {
            await this.revisions.record(change, current.fields, actor.id);
          }
          await this.prisma.contentChange.deleteMany({ where: { id: change.id } });
          result.published.push(change.id);
        } catch (error) {
          const reason =
            error instanceof ContentfulRequestError
              ? error.detail
              : error instanceof RecordPublishError
                ? error.message
                : 'The change could not be published';
          result.failed.push({ changeId: change.id, label: change.label, reason });
        }
      }

      if (result.published.length > 0) await this.content.invalidate();
      await this.audit.record({
        action: 'content.published',
        actorId: actor.id,
        targetType: 'content',
        metadata: {
          published: ordered
            .filter((change) => result.published.includes(change.id))
            .map((change) => ({ id: change.resourceId, label: change.label })),
          failed: result.failed.length,
        },
        client,
      });
      return result;
    } finally {
      this.publishing = false;
    }
  }
}
