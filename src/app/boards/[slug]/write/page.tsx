import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import BoardPostForm from '@/components/BoardPostForm';
import { canWriteBoard } from '@/lib/boards';
import { getBoardBySlug, getViewerContext } from '@/lib/boards-server';

export const dynamic = 'force-dynamic';

export default async function BoardWritePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [board, viewer] = await Promise.all([getBoardBySlug(slug), getViewerContext()]);

  if (!board) notFound();
  if (!viewer.userId) redirect(`/login?next=/boards/${board.slug}/write`);
  if (!canWriteBoard(board, viewer)) redirect(`/boards/${board.slug}`);

  return (
    <PublicShell active="/boards">
      <main className="mx-auto max-w-[960px] space-y-6 px-4 py-8 sm:px-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ddd9] pb-4">
          <h1 className="text-[28px] font-bold text-[#222222]">{board.name} 글쓰기</h1>
          <Link
            href={`/boards/${board.slug}`}
            className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
          >
            ← 목록으로
          </Link>
        </div>

        <BoardPostForm
          board={board}
          userId={viewer.userId}
          canPin={viewer.isStaff || viewer.role === 'admin'}
        />
      </main>
    </PublicShell>
  );
}
