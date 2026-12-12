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
      <main className="mx-auto max-w-4xl space-y-6 px-5 pt-8 sm:px-8 sm:pt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              NEW POST
            </p>
            <h1 className="mt-1 text-2xl font-bold text-sol-deep">{board.name} 글쓰기</h1>
          </div>
          <Link
            href={`/boards/${board.slug}`}
            className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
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
