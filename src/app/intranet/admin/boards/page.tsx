import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import AdminBoardManager from '@/components/AdminBoardManager';
import type { Board } from '@/lib/boards';

export const dynamic = 'force-dynamic';

export default async function AdminBoardsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const { data: boardRows, error: boardErr } = await supabase
    .from('boards')
    .select('id, slug, name, description, board_type, read_scope, write_scope, categories, sort_order, is_active, created_at')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  const boardsTableReady = !boardErr;
  const boards = (boardRows ?? []) as Board[];

  const countMap: Record<string, number> = {};
  if (boardsTableReady && boards.length > 0) {
    const { data: postIds } = await supabase.from('board_posts').select('board_id');
    for (const row of postIds ?? []) {
      countMap[row.board_id] = (countMap[row.board_id] ?? 0) + 1;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            DYNAMIC BOARDS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">동적 게시판 관리</h1>
          <p className="mt-1 text-xs text-sol-muted">
            게시판 신설, 목록/갤러리 유형, 열람·작성 권한, 말머리, 노출 순서 및 숨김/삭제를 관리합니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/boards"
            className="rounded-full border border-sol-mint bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-mint/40"
          >
            공개 게시판 보기 ↗
          </Link>
          <Link
            href="/intranet/admin"
            className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
          >
            ← 관리자 홈으로
          </Link>
        </div>
      </div>

      <AdminBoardManager
        boards={boards}
        postCounts={countMap}
        boardsTableReady={boardsTableReady}
      />
    </div>
  );
}
