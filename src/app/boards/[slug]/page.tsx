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
  params: { cat?: string; q?: string; page?: number }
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
        <main className="mx-auto max-w-4xl space-y-6 px-5 pt-10 sm:px-8">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-8 text-center">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ACCESS RESTRICTED
            </p>
            <h1 className="mt-2 text-2xl font-bold text-sol-deep">{board.name}</h1>
            <p className="mt-2 text-sm text-sol-muted">
              이 게시판은 <strong>{READ_SCOPE_LABEL[board.read_scope]}</strong> 전용 공간입니다.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {!viewer.userId && (
                <Link
                  href={`/login?next=/boards/${board.slug}`}
                  className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep"
                >
                  로그인하기
                </Link>
              )}
              <Link
                href="/boards"
                className="rounded-full border border-sol-border bg-sol-bg px-5 py-2 text-xs font-semibold text-sol-deep hover:border-sol-forest"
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
      { count: 'exact' }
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
      <main className="mx-auto max-w-6xl space-y-8 px-5 pt-8 sm:px-8 sm:pt-10">
        {/* 게시판 전환 탭 */}
        {readableTabs.length > 0 && (
          <nav aria-label="게시판 목록" className="flex flex-wrap gap-2">
            {readableTabs.map((b) => {
              const isCurrent = b.slug === board.slug;
              return (
                <Link
                  key={b.id}
                  href={`/boards/${b.slug}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isCurrent
                      ? 'bg-sol-forest text-sol-surface'
                      : 'border border-sol-border bg-sol-surface text-sol-muted hover:border-sol-forest hover:text-sol-deep'
                  }`}
                >
                  {b.name}
                </Link>
              );
            })}
          </nav>
        )}

        {/* 게시판 헤더 */}
        <section className="flex flex-wrap items-end justify-between gap-4 rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-9">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sol-surface px-3 py-0.5 font-[family-name:var(--font-display)] text-[11px] font-bold text-sol-forest ring-1 ring-sol-border">
                {BOARD_TYPE_LABEL[board.board_type]}
              </span>
              <span className="font-mono text-xs text-sol-muted tabular-nums">
                총 {totalCount}건
              </span>
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-sol-deep">
              {board.name}
            </h1>
            {board.description && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-sol-muted">
                {board.description}
              </p>
            )}
          </div>

          {writable && (
            <Link
              href={`/boards/${board.slug}/write`}
              className="rounded-full bg-sol-forest px-5 py-2.5 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
            >
              + 글쓰기
            </Link>
          )}
        </section>

        {/* 말머리 필터 & 검색 */}
        <section className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {board.categories.length > 0 && (
              <>
                <Link
                  href={buildPageHref(board.slug, { q: searchQuery })}
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                    !currentCat
                      ? 'bg-sol-deep text-sol-surface'
                      : 'border border-sol-border bg-sol-surface text-sol-muted hover:border-sol-forest'
                  }`}
                >
                  전체
                </Link>
                {board.categories.map((cat) => (
                  <Link
                    key={cat}
                    href={buildPageHref(board.slug, { cat, q: searchQuery })}
                    className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors ${
                      currentCat === cat
                        ? 'bg-sol-deep text-sol-surface'
                        : 'border border-sol-border bg-sol-surface text-sol-muted hover:border-sol-forest'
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
              className="w-48 rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs text-sol-deep focus:border-sol-forest focus:outline-none sm:w-60"
            />
            <button
              type="submit"
              className="rounded-full border border-sol-border bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest hover:border-sol-forest"
            >
              검색
            </button>
          </form>
        </section>

        {/* 게시글 목록 또는 갤러리 카드 */}
        {posts.length === 0 ? (
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-10 text-center text-sm text-sol-muted">
            {searchQuery || currentCat
              ? '검색 조건에 맞는 게시글이 없습니다.'
              : '등록된 게시글이 없습니다.'}
          </div>
        ) : board.board_type === 'gallery' ? (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <Link
                key={p.id}
                href={`/boards/${board.slug}/${p.id}`}
                className="group overflow-hidden rounded-3xl border border-sol-border bg-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60 hover:shadow-[0_12px_30px_-18px_rgba(45,106,79,0.35)]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-sol-recess">
                  {p.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.thumbnail_url}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-[350ms] group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs font-medium text-sol-muted">
                      이미지 없음
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {p.is_pinned && (
                      <span className="rounded-full bg-sol-sun px-2 py-0.5 text-[10px] font-bold text-sol-deep">
                        고정
                      </span>
                    )}
                    {p.category && (
                      <span className="rounded-full bg-sol-recess px-2.5 py-0.5 text-[11px] font-semibold text-sol-forest">
                        {p.category}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 line-clamp-2 text-base font-bold text-sol-deep group-hover:text-sol-forest">
                    {p.title}
                  </h2>
                  <div className="mt-3 flex items-center justify-between text-xs text-sol-muted">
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
          <section className="divide-y divide-sol-border overflow-hidden rounded-2xl border border-sol-border bg-sol-surface">
            {posts.map((p) => {
              const attachCount = p.attachments.length + p.external_links.length;
              return (
                <Link
                  key={p.id}
                  href={`/boards/${board.slug}/${p.id}`}
                  className={`flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-sol-bg/70 ${
                    p.is_pinned ? 'bg-sol-sun-soft/35' : ''
                  }`}
                >
                  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
                    {p.is_pinned && (
                      <span className="shrink-0 rounded-full bg-sol-sun px-2.5 py-0.5 text-[11px] font-bold text-sol-deep">
                        공지
                      </span>
                    )}
                    {p.category && (
                      <span className="shrink-0 rounded-full bg-sol-recess px-2.5 py-0.5 text-[11px] font-semibold text-sol-forest">
                        {p.category}
                      </span>
                    )}
                    <span className="truncate text-[15px] font-medium text-sol-deep">
                      {p.title}
                    </span>
                    {attachCount > 0 && (
                      <span className="shrink-0 rounded-full border border-sol-border bg-sol-bg px-2 py-0.5 font-mono text-[10px] text-sol-muted">
                        첨부 {attachCount}
                      </span>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-4 text-xs text-sol-muted">
                    <span>{p.author_name || '관리자'}</span>
                    <span className="font-mono tabular-nums">{formatDate(p.created_at)}</span>
                    <span className="font-mono tabular-nums">조회 {p.view_count}</span>
                  </div>
                </Link>
              );
            })}
          </section>
        )}

        {/* 페이지네이션 */}
        {totalPages > 1 && (
          <nav aria-label="페이지 이동" className="flex items-center justify-center gap-2">
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
              <Link
                key={pNum}
                href={buildPageHref(board.slug, { cat: currentCat, q: searchQuery, page: pNum })}
                aria-current={pNum === page ? 'page' : undefined}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-full font-mono text-xs font-semibold transition-colors ${
                  pNum === page
                    ? 'bg-sol-forest text-sol-surface'
                    : 'border border-sol-border bg-sol-surface text-sol-deep hover:border-sol-forest'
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
