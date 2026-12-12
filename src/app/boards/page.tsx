import type { Metadata } from 'next';
import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';
import {
  BOARD_TYPE_LABEL,
  READ_SCOPE_LABEL,
  WRITE_SCOPE_LABEL,
  canReadBoard,
} from '@/lib/boards';
import { getActiveBoards, getViewerContext } from '@/lib/boards-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '게시판',
  description: '공지사항, 정관·연구·서식 자료실, 활동사진 갤러리 및 5대 전문 분과 소식',
};

export default async function BoardsIndexPage() {
  const [boards, viewer] = await Promise.all([getActiveBoards(), getViewerContext()]);

  const countMap: Record<string, number> = {};
  if (hasSupabaseEnv() && boards.length > 0) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.from('board_posts').select('board_id');
      for (const row of data ?? []) {
        countMap[row.board_id] = (countMap[row.board_id] ?? 0) + 1;
      }
    } catch {
      // ignore count error
    }
  }

  const visibleBoards = boards.filter((b) => canReadBoard(b, viewer));

  return (
    <PublicShell active="/boards">
      <main className="mx-auto max-w-6xl space-y-10 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            COMMUNITY BOARDS
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            협회 게시판
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-sol-muted">
            공지사항, 연구·서식 자료실, 현장 활동사진 갤러리, 5대 전문 분과 소식을 확인하고 참여할 수 있습니다.
          </p>
        </section>

        {visibleBoards.length === 0 ? (
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-8 text-center text-sm text-sol-muted">
            열람 가능한 게시판이 없습니다. (관리자가 게시판을 개설하거나 DB 마이그레이션을 실행하면 표시됩니다.)
          </div>
        ) : (
          <section className="grid gap-5 sm:grid-cols-2">
            {visibleBoards.map((b) => (
              <Link
                key={b.id}
                href={`/boards/${b.slug}`}
                className="group flex flex-col justify-between rounded-3xl border border-sol-border bg-sol-surface p-6 transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60 hover:shadow-[0_12px_30px_-18px_rgba(45,106,79,0.35)]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-sol-recess px-3 py-0.5 text-[11px] font-semibold text-sol-forest">
                      {BOARD_TYPE_LABEL[b.board_type]}
                    </span>
                    <span className="font-mono text-xs text-sol-muted tabular-nums">
                      게시글 {countMap[b.id] ?? 0}건
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-bold text-sol-deep group-hover:text-sol-forest">
                    {b.name}
                  </h2>
                  {b.description && (
                    <p className="mt-2 text-sm leading-relaxed text-sol-muted">{b.description}</p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-sol-border/70 pt-4 text-xs text-sol-muted">
                  <span>
                    열람: {READ_SCOPE_LABEL[b.read_scope]} · 작성: {WRITE_SCOPE_LABEL[b.write_scope]}
                  </span>
                  <span className="font-semibold text-sol-forest">들어가기 →</span>
                </div>
              </Link>
            ))}
          </section>
        )}
      </main>
    </PublicShell>
  );
}
