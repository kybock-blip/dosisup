import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import BoardPostForm from '@/components/BoardPostForm';
import { createClient } from '@/lib/supabase-server';
import {
  canManagePost,
  sanitizeAttachments,
  sanitizeExternalLinks,
  type BoardPost,
} from '@/lib/boards';
import { getBoardBySlug, getViewerContext } from '@/lib/boards-server';

export const dynamic = 'force-dynamic';

export default async function BoardEditPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const [board, viewer] = await Promise.all([getBoardBySlug(slug), getViewerContext()]);

  if (!board) notFound();
  if (!viewer.userId) redirect(`/login?next=/boards/${board.slug}/${id}/edit`);

  const supabase = await createClient();
  const { data: postRow } = await supabase
    .from('board_posts')
    .select(
      'id, board_id, category, title, content, author_id, author_name, is_pinned, view_count, thumbnail_url, attachments, external_links, created_at, updated_at',
    )
    .eq('id', id)
    .eq('board_id', board.id)
    .maybeSingle();

  if (!postRow) notFound();
  if (!canManagePost(postRow.author_id, viewer)) {
    redirect(`/boards/${board.slug}/${id}`);
  }

  const initialPost: BoardPost = {
    ...postRow,
    attachments: sanitizeAttachments(postRow.attachments),
    external_links: sanitizeExternalLinks(postRow.external_links),
  };

  return (
    <PublicShell active="/boards">
      <main className="mx-auto max-w-[960px] space-y-6 px-4 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ddd9] pb-4">
          <h1 className="text-[28px] font-bold text-[#222222]">{board.name} 글 수정</h1>
          <Link
            href={`/boards/${board.slug}/${id}`}
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
          >
            ← 게시글로
          </Link>
        </div>

        <BoardPostForm
          board={board}
          userId={viewer.userId}
          canPin={viewer.isStaff || viewer.role === 'admin'}
          initialPost={initialPost}
        />
      </main>
    </PublicShell>
  );
}
