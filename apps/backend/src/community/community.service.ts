import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { CursorPage, PostLikeResultDto } from '@viratec/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { RATE_LIMITS, RateLimitService } from '../security/rate-limit.service';
import { CreatePostDto } from './dto/create-post.dto';
import { ListPostsQueryDto } from './dto/list-posts-query.dto';
import { TtlCache } from '../common/cache/ttl-cache';
import { cursorArgs, cursorCacheKey, toCursorPage } from '../common/pagination/cursor-page';

const CACHE_TTL_MS = 30_000;

const AUTHOR_SELECT = {
  id: true,
  name: true,
  faculty: true,
  role: true,
  avatarUrl: true,
} satisfies Prisma.UserSelect;

type PostDto = Prisma.CommunityPostGetPayload<{
  include: { author: { select: typeof AUTHOR_SELECT } };
}>;

@Injectable()
export class CommunityService {
  private listCache = new TtlCache<CursorPage<PostDto>>(CACHE_TTL_MS);
  private itemCache = new TtlCache<PostDto>(CACHE_TTL_MS);

  constructor(
    private prisma: PrismaService,
    private rateLimit: RateLimitService,
  ) {}

  clearCache() {
    this.listCache.clear();
    this.itemCache.clear();
  }

  async findAll(query: ListPostsQueryDto, viewerId: string | null) {
    const { tag } = query;
    const page = await this.listCache.get(cursorCacheKey(query, tag), async () => {
      const posts = await this.prisma.communityPost.findMany({
        where: tag ? { tags: { has: tag } } : undefined,
        include: { author: { select: AUTHOR_SELECT } },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        ...cursorArgs(query),
      });
      return toCursorPage(posts, query.limit);
    });
    const liked = await this.likedPostIds(
      viewerId,
      page.data.map((post) => post.id),
    );
    return {
      ...page,
      data: page.data.map((post) => ({ ...post, likedByMe: liked.has(post.id) })),
    };
  }

  async findById(id: string, viewerId: string | null) {
    const post = await this.itemCache.get(id, async () => {
      const found = await this.prisma.communityPost.findUnique({
        where: { id },
        include: { author: { select: AUTHOR_SELECT } },
      });

      if (!found) {
        throw new NotFoundException(`Community post with ID ${id} not found`);
      }

      return found;
    });

    return { ...post, likedByMe: await this.hasLiked(viewerId, id) };
  }

  async create(dto: CreatePostDto, authorId: string) {
    await this.rateLimit.consume(`community:post:${authorId}`, RATE_LIMITS.communityPostPerAccount);
    const post = await this.prisma.communityPost.create({
      data: { ...dto, authorId },
      include: { author: { select: AUTHOR_SELECT } },
    });
    this.clearCache();
    return { ...post, likedByMe: false };
  }

  async remove(postId: string, userId: string) {
    const post = await this.prisma.communityPost.findUnique({
      where: { id: postId },
      select: { authorId: true },
    });
    if (!post) {
      throw new NotFoundException(`Community post with ID ${postId} not found`);
    }
    if (post.authorId !== userId) {
      throw new ForbiddenException('Only the author can delete a post');
    }

    await this.prisma.communityPost.delete({ where: { id: postId } });
    this.clearCache();
    return { success: true };
  }

  async toggleLike(postId: string, userId: string): Promise<PostLikeResultDto> {
    await this.rateLimit.consume(`community:like:${userId}`, RATE_LIMITS.communityLikePerAccount);

    try {
      const result = await this.prisma.$transaction(async (tx) => {
        const post = await tx.communityPost.findUnique({
          where: { id: postId },
          select: { id: true },
        });
        if (!post) {
          throw new NotFoundException(`Community post with ID ${postId} not found`);
        }

        const removed = await tx.postLike.deleteMany({ where: { postId, userId } });
        if (removed.count > 0) {
          const [updated] = await tx.$queryRaw<{ likesCount: number }[]>`
            UPDATE "community_posts"
            SET "likesCount" = GREATEST(0, "likesCount" - 1)
            WHERE "id" = ${postId}
            RETURNING "likesCount"
          `;
          if (!updated) {
            throw new NotFoundException(`Community post with ID ${postId} not found`);
          }
          return { liked: false, likesCount: updated.likesCount };
        }

        const added = await tx.postLike.createMany({
          data: [{ postId, userId }],
          skipDuplicates: true,
        });
        if (added.count === 0) {
          const current = await tx.communityPost.findUnique({
            where: { id: postId },
            select: { likesCount: true },
          });
          if (!current) {
            throw new NotFoundException(`Community post with ID ${postId} not found`);
          }
          return { liked: true, likesCount: current.likesCount };
        }

        const updated = await tx.communityPost.update({
          where: { id: postId },
          data: { likesCount: { increment: 1 } },
          select: { likesCount: true },
        });
        return { liked: true, likesCount: updated.likesCount };
      });
      this.clearCache();
      return result;
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === 'P2003' || error.code === 'P2025')
      ) {
        throw new NotFoundException(`Community post with ID ${postId} not found`);
      }
      throw error;
    }
  }

  private async hasLiked(viewerId: string | null, postId: string) {
    if (!viewerId) return false;
    const like = await this.prisma.postLike.findUnique({
      where: { userId_postId: { userId: viewerId, postId } },
      select: { id: true },
    });
    return like !== null;
  }

  private async likedPostIds(viewerId: string | null, postIds: string[]): Promise<Set<string>> {
    if (!viewerId || postIds.length === 0) return new Set();
    const likes = await this.prisma.postLike.findMany({
      where: { userId: viewerId, postId: { in: postIds } },
      select: { postId: true },
    });
    return new Set(likes.map((like) => like.postId));
  }
}
