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
  title: '자료실 · 게시판',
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
      <main>
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              자료실 · 게시판
            </h1>
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
              공지사항, 정관·연구·서식 자료실, 현장 활동사진 갤러리, 5대 전문 분과 소식을 확인하고 참여할 수 있습니다.
            </p>
          </div>
        </section>

        <section className="bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            {visibleBoards.length === 0 ? (
              <div className="border-y border-[#d8ddd9] bg-[#f6f7f6] px-6 py-10 text-[16px] text-[#555e59]">
                열람 가능한 게시판이 없습니다.
              </div>
            ) : (
              <ul className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9]">
                {visibleBoards.map((b) => (
                  <li
                    key={b.id}
                    className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-6"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[14px]">
                        <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2 py-0.5 font-semibold text-[#1b4d35]">
                          {BOARD_TYPE_LABEL[b.board_type]}
                        </span>
                        <span className="font-mono text-[#555e59] tabular-nums">
                          게시글 {countMap[b.id] ?? 0}건
                        </span>
                      </div>
                      <h2 className="text-[19px] font-bold text-[#222222]">
                        <Link
                          href={`/boards/${b.slug}`}
                          className="hover:text-[#1b4d35] hover:underline underline-offset-4"
                        >
                          {b.name}
                        </Link>
                      </h2>
                      {b.description && (
                        <p className="text-[16px] leading-[1.7] text-[#555e59]">{b.description}</p>
                      )}
                      <p className="text-[14px] text-[#555e59]">
                        열람: {READ_SCOPE_LABEL[b.read_scope]} · 작성: {WRITE_SCOPE_LABEL[b.write_scope]}
                      </p>
                    </div>

                    <Link
                      href={`/boards/${b.slug}`}
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
                    >
                      들어가기
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
