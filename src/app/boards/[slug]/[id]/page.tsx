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
        <main className="mx-auto max-w-[800px] px-4 py-12 sm:px-8">
          <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-8">
            <h1 className="text-[24px] font-bold text-[#222222]">열람 권한이 필요합니다</h1>
            <p className="mt-2 text-[16px] text-[#555e59]">
              로그인 후 게시글 내용을 확인할 수 있습니다.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!viewer.userId && (
                <Link
                  href={`/login?next=/boards/${board.slug}/${id}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white hover:bg-[#143b28]"
                >
                  로그인하기
                </Link>
              )}
              <Link
                href={`/boards/${board.slug}`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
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
        'id, board_id, category, title, content, author_id, author_name, is_pinned, view_count, thumbnail_url, attachments, external_links, created_at, updated_at',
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

      <main className="mx-auto max-w-[1000px] space-y-8 px-4 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/boards/${board.slug}`}
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
          >
            ← {board.name} 목록으로
          </Link>

          {canManage && (
            <div className="flex items-center gap-2">
              <Link
                href={`/boards/${board.slug}/${post.id}/edit`}
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
              >
                수정
              </Link>
              <PostDeleteButton slug={board.slug} postId={post.id} />
            </div>
          )}
        </div>

        <article className="space-y-6 border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white py-6">
          <header className="space-y-3 border-b border-[#d8ddd9] pb-5">
            <div className="flex flex-wrap items-center gap-2 text-[14px]">
              {post.is_pinned && (
                <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2.5 py-0.5 font-bold text-[#1b4d35]">
                  상단 고정
                </span>
              )}
              {post.category && (
                <span className="font-semibold text-[#1b4d35]">[{post.category}]</span>
              )}
            </div>
            <h1 className="text-[26px] leading-[1.35] font-bold text-[#222222] sm:text-[32px]">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-[14px] text-[#555e59]">
              <span>작성자: {post.author_name || '관리자'}</span>
              <span className="font-mono tabular-nums">작성일: {formatDate(post.created_at)}</span>
              <span className="font-mono tabular-nums">조회수: {post.view_count}</span>
            </div>
          </header>

          {post.thumbnail_url && (
            <div className="overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnail_url}
                alt={post.title}
                className="max-h-[480px] w-full object-contain"
              />
            </div>
          )}

          <div className="min-h-[160px] whitespace-pre-wrap text-[16px] leading-[1.8] text-[#222222]">
            {post.content}
          </div>

          {(post.attachments.length > 0 || post.external_links.length > 0) && (
            <section className="space-y-4 border-t border-[#d8ddd9] pt-6">
              {post.attachments.length > 0 && (
                <div className="space-y-2">
                  <h2 className="text-[15px] font-bold text-[#222222]">
                    첨부파일 ({post.attachments.length})
                  </h2>
                  <ul className="divide-y divide-[#d8ddd9] rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
                    {post.attachments.map((att, idx) => (
                      <li
                        key={`${att.url}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[14px]"
                      >
                        <span className="font-medium text-[#222222]">
                          {att.name}
                          {att.size > 0 && (
                            <span className="ml-2 font-mono text-[#555e59]">
                              ({formatFileSize(att.size)})
                            </span>
                          )}
                        </span>
                        <a
                          href={att.url}
                          target="_blank"
                          rel="noreferrer"
                          download={att.name}
                          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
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
                  <h2 className="text-[15px] font-bold text-[#222222]">외부 자료 링크</h2>
                  <div className="flex flex-wrap gap-2">
                    {post.external_links.map((link, idx) => (
                      <a
                        key={`${link.url}-${idx}`}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-4 text-[14px] font-semibold text-[#1b4d35] hover:border-[#1b4d35]"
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
