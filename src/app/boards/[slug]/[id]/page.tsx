import Link from 'next/link';
import { notFound } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import {
  BoardCommentsSection,
  PostDeleteButton,
  PostViewCounter,
} from '@/components/BoardPostControls';
import { createClient } from '@/lib/supabase-server';
import {
  canManagePost,
  canReadBoard,
  formatFileSize,
  sanitizeAttachments,
  sanitizeExternalLinks,
  type BoardComment,
  type BoardPost,
} from '@/lib/boards';
import { getBoardBySlug, getViewerContext } from '@/lib/boards-server';
import { formatDate } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function BoardPostDetailPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;

  const [board, viewer] = await Promise.all([getBoardBySlug(slug), getViewerContext()]);
  if (!board) notFound();

  if (!canReadBoard(board, viewer)) {
    return (
      <PublicShell active="/boards">
        <main className="mx-auto max-w-4xl px-5 pt-10 sm:px-8">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-8 text-center">
            <h1 className="text-xl font-bold text-sol-deep">열람 권한이 필요합니다</h1>
            <p className="mt-2 text-sm text-sol-muted">
              로그인 후 게시글 내용을 확인할 수 있습니다.
            </p>
            <div className="mt-5 flex justify-center gap-3">
              {!viewer.userId && (
                <Link
                  href={`/login?next=/boards/${board.slug}/${id}`}
                  className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep"
                >
                  로그인하기
                </Link>
              )}
              <Link
                href={`/boards/${board.slug}`}
                className="rounded-full border border-sol-border bg-sol-bg px-5 py-2 text-xs font-semibold text-sol-deep"
              >
                목록으로
              </Link>
            </div>
          </div>
        </main>
      </PublicShell>
    );
  }

  const supabase = await createClient();
  const [{ data: postRow }, { data: commentRows }] = await Promise.all([
    supabase
      .from('board_posts')
      .select(
        'id, board_id, category, title, content, author_id, author_name, is_pinned, view_count, thumbnail_url, attachments, external_links, created_at, updated_at'
      )
      .eq('id', id)
      .eq('board_id', board.id)
      .maybeSingle(),
    supabase
      .from('board_comments')
      .select('id, post_id, author_id, author_name, content, created_at')
      .eq('post_id', id)
      .order('created_at', { ascending: true }),
  ]);

  if (!postRow) notFound();

  const post: BoardPost = {
    ...postRow,
    attachments: sanitizeAttachments(postRow.attachments),
    external_links: sanitizeExternalLinks(postRow.external_links),
  };
  const comments = (commentRows ?? []) as BoardComment[];
  const canManage = canManagePost(post.author_id, viewer);

  return (
    <PublicShell active="/boards">
      <PostViewCounter postId={post.id} />

      <main className="mx-auto max-w-4xl space-y-6 px-5 pt-8 sm:px-8 sm:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/boards/${board.slug}`}
            className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
          >
            ← {board.name} 목록으로
          </Link>

          {canManage && (
            <div className="flex items-center gap-2">
              <Link
                href={`/boards/${board.slug}/${post.id}/edit`}
                className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
              >
                수정
              </Link>
              <PostDeleteButton slug={board.slug} postId={post.id} />
            </div>
          )}
        </div>

        <article className="space-y-6 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-9">
          <header className="space-y-3 border-b border-sol-border pb-5">
            <div className="flex flex-wrap items-center gap-2">
              {post.is_pinned && (
                <span className="rounded-full bg-sol-sun px-2.5 py-0.5 text-[11px] font-bold text-sol-deep">
                  상단 고정
                </span>
              )}
              {post.category && (
                <span className="rounded-full bg-sol-recess px-3 py-0.5 text-xs font-semibold text-sol-forest">
                  {post.category}
                </span>
              )}
            </div>
            <h1 className="text-2xl leading-snug font-bold text-sol-deep sm:text-3xl">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-sol-muted">
              <span>작성자: {post.author_name || '관리자'}</span>
              <span className="font-mono tabular-nums">작성일: {formatDate(post.created_at)}</span>
              <span className="font-mono tabular-nums">조회수: {post.view_count}</span>
            </div>
          </header>

          {post.thumbnail_url && (
            <div className="overflow-hidden rounded-2xl border border-sol-border bg-sol-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail_url}
                alt={post.title}
                className="max-h-[480px] w-full object-contain"
              />
            </div>
          )}

          <div className="min-h-[160px] whitespace-pre-wrap text-[15px] leading-[1.8] text-sol-deep">
            {post.content}
          </div>

          {(post.attachments.length > 0 || post.external_links.length > 0) && (
            <section className="space-y-4 border-t border-sol-border pt-6">
              {post.attachments.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-xs font-bold tracking-wider text-sol-forest uppercase">
                    첨부파일 ({post.attachments.length})
                  </h2>
                  <ul className="space-y-2">
                    {post.attachments.map((att, idx) => (
                      <li
                        key={`${att.url}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sol-border bg-sol-bg px-4 py-2.5 text-xs"
                      >
                        <span className="font-medium text-sol-deep">
                          {att.name}
                          {att.size > 0 && (
                            <span className="ml-2 font-mono text-sol-muted">
                              ({formatFileSize(att.size)})
                            </span>
                          )}
                        </span>
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          download={att.name}
                          className="rounded-full border border-sol-forest bg-sol-surface px-3.5 py-1 font-semibold text-sol-forest hover:bg-sol-recess"
                        >
                          다운로드 ↗
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {post.external_links.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-xs font-bold tracking-wider text-sol-forest uppercase">
                    외부 자료 링크
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {post.external_links.map((link, idx) => (
                      <a
                        key={`${link.url}-${idx}`}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-sol-mint bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:bg-sol-mint/50"
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </article>

        <BoardCommentsSection
          slug={board.slug}
          postId={post.id}
          comments={comments}
          viewer={viewer}
        />
      </main>
    </PublicShell>
  );
}
