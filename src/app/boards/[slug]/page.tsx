import Link from 'next/link';
import { notFound } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import { createClient } from '@/lib/supabase-server';
import {
  BOARD_TYPE_LABEL,
  PAGE_SIZE,
  READ_SCOPE_LABEL,
  canReadBoard,
  canWriteBoard,
  escapePostgrestSearch,
  sanitizeAttachments,
  sanitizeExternalLinks,
  type BoardPostListItem,
} from '@/lib/boards';
import { getActiveBoards, getBoardBySlug, getViewerContext } from '@/lib/boards-server';
import { formatDate } from '@/lib/types';

export const dynamic = 'force-dynamic';

function buildPageHref(
  slug: string,
  params: { cat?: string; q?: string; page?: number },
): string {
  const sp = new URLSearchParams();
  if (params.cat) sp.set('cat', params.cat);
  if (params.q) sp.set('q', params.q);
  if (params.page && params.page > 1) sp.set('page', String(params.page));
  const qs = sp.toString();
  return qs ? `/boards/${slug}?${qs}` : `/boards/${slug}`;
}

export default async function BoardDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cat?: string; q?: string; page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const currentCat = (sp.cat ?? '').trim();
  const searchQuery = (sp.q ?? '').trim();
  const page = Math.max(1, Number(sp.page) || 1);

  const [board, allBoards, viewer] = await Promise.all([
    getBoardBySlug(slug),
    getActiveBoards(),
    getViewerContext(),
  ]);

  if (!board) notFound();

  const readableTabs = allBoards.filter((b) => canReadBoard(b, viewer));
  const readable = canReadBoard(board, viewer);
  const writable = canWriteBoard(board, viewer);

  if (!readable) {
    return (
      <PublicShell active="/boards">
        <main className="mx-auto max-w-[800px] px-4 py-12 sm:px-8">
          <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-8">
            <h1 className="text-[24px] font-bold text-[#222222]">{board.name}</h1>
            <p className="mt-3 text-[16px] text-[#555e59]">
              이 게시판은 <strong>{READ_SCOPE_LABEL[board.read_scope]}</strong> 전용 공간입니다.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {!viewer.userId && (
                <Link
                  href={`/login?next=/boards/${board.slug}`}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white hover:bg-[#143b28]"
                >
                  로그인하기
                </Link>
              )}
              <Link
                href="/boards"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
              >
                게시판 목록으로
              </Link>
            </div>
          </div>
        </main>
      </PublicShell>
    );
  }

  const supabase = await createClient();
  let query = supabase
    .from('board_posts')
    .select(
      'id, board_id, category, title, author_id, author_name, is_pinned, view_count, thumbnail_url, attachments, external_links, created_at, updated_at',
      { count: 'exact' },
    )
    .eq('board_id', board.id);

  if (currentCat) {
    query = query.eq('category', currentCat);
  }

  const escapedQ = escapePostgrestSearch(searchQuery);
  if (escapedQ) {
    query = query.or(`title.ilike.%${escapedQ}%,content.ilike.%${escapedQ}%`);
  }

  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data: postRows, count } = await query
    .order('is_pinned', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to);

  const posts: BoardPostListItem[] = (postRows ?? []).map((row) => ({
    ...row,
    attachments: sanitizeAttachments(row.attachments),
    external_links: sanitizeExternalLinks(row.external_links),
  }));

  const totalCount = count ?? posts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <PublicShell active="/boards">
      <main className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-8 sm:py-12">
        {/* 게시판 전환 탭 */}
        {readableTabs.length > 0 && (
          <nav
            aria-label="게시판 목록"
            className="flex flex-nowrap gap-4 overflow-x-auto border-b border-[#d8ddd9] sm:flex-wrap sm:overflow-visible"
          >
            {readableTabs.map((b) => {
              const isCurrent = b.slug === board.slug;
              return (
                <Link
                  key={b.id}
                  href={`/boards/${b.slug}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`inline-flex min-h-[44px] shrink-0 items-center border-b-2 px-1 text-[15px] whitespace-nowrap transition-colors ${
                    isCurrent
                      ? 'border-[#1b4d35] font-bold text-[#1b4d35]'
                      : 'border-transparent font-medium text-[#555e59] hover:text-[#222222]'
                  }`}
                >
                  {b.name}
                </Link>
              );
            })}
          </nav>
        )}

        {/* 게시판 헤더 */}
        <section className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[14px]">
              <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2 py-0.5 font-semibold text-[#1b4d35]">
                {BOARD_TYPE_LABEL[board.board_type]}
              </span>
              <span className="font-mono text-[#555e59] tabular-nums">총 {totalCount}건</span>
            </div>
            <h1 className="mt-2 text-[28px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[36px]">
              {board.name}
            </h1>
            {board.description && (
              <p className="mt-2 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
                {board.description}
              </p>
            )}
          </div>

          {writable && (
            <Link
              href={`/boards/${board.slug}/write`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28]"
            >
              글쓰기
            </Link>
          )}
        </section>

        {/* 말머리 필터 & 검색 */}
        <section className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {board.categories.length > 0 && (
              <>
                <Link
                  href={buildPageHref(board.slug, { q: searchQuery })}
                  className={`inline-flex min-h-[44px] items-center rounded-[4px] border px-3.5 text-[14px] font-semibold transition-colors ${
                    !currentCat
                      ? 'border-[#1b4d35] bg-[#1b4d35] text-white'
                      : 'border-[#d8ddd9] bg-white text-[#222222] hover:bg-[#f6f7f6]'
                  }`}
                >
                  전체
                </Link>
                {board.categories.map((cat) => (
                  <Link
                    key={cat}
                    href={buildPageHref(board.slug, { cat, q: searchQuery })}
                    className={`inline-flex min-h-[44px] items-center rounded-[4px] border px-3.5 text-[14px] font-semibold transition-colors ${
                      currentCat === cat
                        ? 'border-[#1b4d35] bg-[#1b4d35] text-white'
                        : 'border-[#d8ddd9] bg-white text-[#222222] hover:bg-[#f6f7f6]'
                    }`}
                  >
                    {cat}
                  </Link>
                ))}
              </>
            )}
          </div>

          <form method="get" action={`/boards/${board.slug}`} className="flex items-center gap-2">
            {currentCat && <input type="hidden" name="cat" value={currentCat} />}
            <input
              type="search"
              name="q"
              defaultValue={searchQuery}
              aria-label="제목 또는 본문 검색"
              placeholder="제목·본문 검색"
              className="min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:w-64"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-[6px] border border-[#222222] bg-white px-4 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
            >
              검색
            </button>
          </form>
        </section>

        {/* 게시글 목록 또는 갤러리 */}
        {posts.length === 0 ? (
          <div className="border-y border-[#d8ddd9] bg-[#f6f7f6] px-6 py-10 text-[16px] text-[#555e59]">
            {searchQuery || currentCat
              ? '검색 조건에 맞는 게시글이 없습니다.'
              : '등록된 게시글이 없습니다.'}
          </div>
        ) : board.board_type === 'gallery' ? (
          <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link
                key={p.id}
                href={`/boards/${board.slug}/${p.id}`}
                className="group overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white transition-colors hover:border-[#1b4d35]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#f6f7f6]">
                  {p.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.thumbnail_url}
                      alt={p.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[14px] text-[#555e59]">
                      이미지 없음
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2 text-[13px]">
                    {p.is_pinned && (
                      <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 font-bold text-[#1b4d35]">
                        고정
                      </span>
                    )}
                    {p.category && (
                      <span className="font-semibold text-[#1b4d35]">[{p.category}]</span>
                    )}
                  </div>
                  <h2 className="mt-2 line-clamp-2 text-[17px] font-bold text-[#222222] group-hover:text-[#1b4d35]">
                    {p.title}
                  </h2>
                  <div className="mt-3 flex items-center justify-between text-[14px] text-[#555e59]">
                    <span>{p.author_name || '관리자'}</span>
                    <span className="font-mono tabular-nums">
                      {formatDate(p.created_at)} · 조회 {p.view_count}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </section>
        ) : (
          <>
            {/* 데스크톱 목록 표 */}
            <div className="hidden border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white md:block">
              <table className="w-full border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]">
                    <th scope="col" className="w-28 px-4 py-3.5">구분</th>
                    <th scope="col" className="px-4 py-3.5">제목</th>
                    <th scope="col" className="w-32 px-4 py-3.5">작성자</th>
                    <th scope="col" className="w-32 px-4 py-3.5">작성일</th>
                    <th scope="col" className="w-20 px-4 py-3.5 text-right">조회</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9]">
                  {posts.map((p) => {
                    const attachCount = p.attachments.length + p.external_links.length;
                    return (
                      <tr
                        key={p.id}
                        className={p.is_pinned ? 'bg-[#f6f7f6]' : 'hover:bg-[#f6f7f6]'}
                      >
                        <td className="px-4 py-4 text-[14px]">
                          {p.is_pinned ? (
                            <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 font-bold text-[#1b4d35]">
                              공지
                            </span>
                          ) : (
                            <span className="text-[#555e59]">{p.category || '일반'}</span>
                          )}
                        </td>
                        <td className="px-4 py-4">
                          <Link
                            href={`/boards/${board.slug}/${p.id}`}
                            className="font-medium text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
                          >
                            {p.title}
                          </Link>
                          {attachCount > 0 && (
                            <span className="ml-2 font-mono text-[13px] text-[#555e59]">
                              [첨부 {attachCount}]
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-4 text-[14px] text-[#555e59]">
                          {p.author_name || '관리자'}
                        </td>
                        <td className="px-4 py-4 font-mono text-[14px] text-[#555e59] tabular-nums">
                          {formatDate(p.created_at)}
                        </td>
                        <td className="px-4 py-4 text-right font-mono text-[14px] text-[#555e59] tabular-nums">
                          {p.view_count}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* 모바일 목록 */}
            <ul className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white md:hidden">
              {posts.map((p) => {
                const attachCount = p.attachments.length + p.external_links.length;
                return (
                  <li key={p.id} className={p.is_pinned ? 'bg-[#f6f7f6]' : ''}>
                    <Link href={`/boards/${board.slug}/${p.id}`} className="block px-3 py-4">
                      <div className="flex flex-wrap items-center gap-2 text-[13px]">
                        {p.is_pinned && (
                          <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 font-bold text-[#1b4d35]">
                            공지
                          </span>
                        )}
                        {p.category && (
                          <span className="font-semibold text-[#1b4d35]">[{p.category}]</span>
                        )}
                        {attachCount > 0 && (
                          <span className="font-mono text-[#555e59]">첨부 {attachCount}</span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[16px] font-medium text-[#222222]">{p.title}</p>
                      <div className="mt-2 flex items-center justify-between text-[14px] text-[#555e59]">
                        <span>{p.author_name || '관리자'}</span>
                        <span className="font-mono tabular-nums">
                          {formatDate(p.created_at)} · 조회 {p.view_count}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <nav aria-label="페이지 이동" className="flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <Link
                key={pNum}
                href={buildPageHref(board.slug, { cat: currentCat, q: searchQuery, page: pNum })}
                aria-current={pNum === page ? 'page' : undefined}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] font-mono text-[14px] font-semibold transition-colors ${
                  pNum === page
                    ? 'bg-[#1b4d35] text-white'
                    : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
                }`}
              >
                {pNum}
              </Link>
            ))}
          </nav>
        )}
      </main>
    </PublicShell>
  );
}
