import Link from 'next/link';
import { KufpaSymbol } from '@/components/KufpaLogo';
import { getActiveBoards, getViewerContext } from '@/lib/boards-server';
import { getSiteContent, type CommonContent } from '@/lib/site-content';

const NAV = [
  { href: '/about', label: '협회소개' },
  { href: '/ci', label: 'CI 소개' },
  { href: '/programs', label: '주요사업' },
  { href: '/events', label: '교육·행사' },
  { href: '/boards', label: '게시판' },
  { href: '/membership', label: '회원안내' },
];

export default async function PublicShell({
  active,
  common,
  children,
}: {
  active?: string;
  common?: CommonContent;
  children: React.ReactNode;
}) {
  const [site, boards, viewer] = await Promise.all([
    common ? Promise.resolve(null) : getSiteContent(),
    getActiveBoards(),
    getViewerContext(),
  ]);
  const c = common ?? site!.common;
  const isStaff = Boolean(viewer.userId && (viewer.isStaff || viewer.role === 'admin'));

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:border focus:border-sol-forest focus:bg-sol-surface focus:px-4 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-sol-deep"
      >
        본문 바로가기
      </a>

      <header className="sticky top-0 z-20 border-b border-sol-border/80 bg-sol-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-4 py-3 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:py-3.5">
          <Link href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-sol-border bg-sol-surface p-1.5 shadow-sm transition-transform duration-[350ms] ease-[var(--ease-sol)] group-hover:scale-105 sm:h-10 sm:w-10"
            >
              <KufpaSymbol variant="color" className="h-full w-full" />
            </span>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold tracking-tight text-sol-deep sm:text-[15px]">
                {c.orgName}
              </div>
              <div className="truncate font-[family-name:var(--font-display)] text-[10px] font-medium tracking-wide text-sol-muted sm:text-[11px]">
                {c.orgNameEn}
              </div>
            </div>
          </Link>

          <nav
            aria-label="주 메뉴"
            className="-mx-4 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-4 pb-0.5 text-xs font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:text-sm lg:mx-0 lg:flex-wrap lg:gap-2 lg:overflow-visible lg:px-0 lg:pb-0"
          >
            {NAV.map((item) => {
              const isActive =
                item.href === '/boards'
                  ? active?.startsWith('/boards')
                  : item.href === '/events'
                  ? active?.startsWith('/events')
                  : active === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 transition-all duration-[350ms] ease-[var(--ease-sol)] sm:px-3.5 ${
                    isActive
                      ? 'bg-sol-recess font-semibold text-sol-deep ring-1 ring-sol-mint'
                      : 'text-sol-muted hover:bg-sol-recess/70 hover:text-sol-deep'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {viewer.userId ? (
              <>
                <Link
                  href="/mypage"
                  aria-current={active === '/mypage' ? 'page' : undefined}
                  className={`ml-0 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-[350ms] ease-[var(--ease-sol)] lg:ml-1 ${
                    active === '/mypage'
                      ? 'bg-sol-deep text-sol-surface'
                      : 'border border-sol-forest bg-sol-recess text-sol-forest hover:bg-sol-mint/50'
                  }`}
                >
                  마이페이지
                </Link>
                {isStaff && (
                  <Link
                    href="/intranet"
                    className="shrink-0 whitespace-nowrap rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep"
                  >
                    임직원 전자결재
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="ml-0 shrink-0 whitespace-nowrap rounded-full border border-sol-border bg-sol-surface px-3.5 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest lg:ml-1"
                >
                  로그인
                </Link>
                <Link
                  href="/signup"
                  className="shrink-0 whitespace-nowrap rounded-full bg-sol-sun px-3.5 py-1.5 text-xs font-bold text-sol-deep transition-colors hover:bg-[#ffe14a]"
                >
                  회원가입
                </Link>
                <Link
                  href="/intranet"
                  className="shrink-0 whitespace-nowrap rounded-full bg-sol-forest px-3.5 py-1.5 text-xs font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep"
                >
                  임직원 전자결재
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <div id="main-content" className="flex-1">{children}</div>

      <footer className="mt-20 border-t border-sol-border bg-sol-surface text-xs text-sol-muted">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="grid gap-8 sm:grid-cols-12">
            <div className="space-y-2.5 sm:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-sol-recess px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-semibold text-sol-forest">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
                KUFPA · Sustainable Urban Forest Network
              </div>
              <p className="text-base font-bold text-sol-deep">{c.orgName}</p>
              <dl className="space-y-1 text-xs leading-relaxed">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-sol-forest">주사무소</dt>
                  <dd>{c.officeAddress}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-sol-forest">설립 근거</dt>
                  <dd>{c.legalBasis}</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-sol-forest">관련 법령</dt>
                  <dd>{c.relatedLaw}</dd>
                </div>
              </dl>
              <p className="pt-1 text-[11px] text-sol-muted/90">{c.footerNote}</p>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-sol-border pt-6 sm:col-span-5 sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8">
              <div className="flex flex-wrap gap-4 font-medium text-sol-deep">
                <Link href="/about" className="hover:text-sol-forest hover:underline underline-offset-4">
                  정관·조직
                </Link>
                <Link href="/ci" className="hover:text-sol-forest hover:underline underline-offset-4">
                  CI 소개
                </Link>
                <Link href="/programs" className="hover:text-sol-forest hover:underline underline-offset-4">
                  사업계획
                </Link>
                <Link href="/events" className="hover:text-sol-forest hover:underline underline-offset-4">
                  교육·행사
                </Link>
                <Link href="/membership" className="hover:text-sol-forest hover:underline underline-offset-4">
                  회원안내
                </Link>
                <Link href="/signup" className="hover:text-sol-forest hover:underline underline-offset-4">
                  회원가입
                </Link>
                {boards.some((b) => b.slug === 'resources' && b.read_scope === 'public') ? null : (
                  <Link href="/boards/resources" className="hover:text-sol-forest hover:underline underline-offset-4">
                    정보공개·자료실
                  </Link>
                )}
                {boards
                  .filter((b) => b.read_scope === 'public')
                  .map((b) => (
                    <Link
                      key={b.id}
                      href={`/boards/${b.slug}`}
                      className="hover:text-sol-forest hover:underline underline-offset-4"
                    >
                      {b.slug === 'resources' ? '정보공개·자료실' : b.name}
                    </Link>
                  ))}
                <Link href="/intranet" className="hover:text-sol-forest hover:underline underline-offset-4">
                  전자결재
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-sol-muted">
                <Link href="/privacy" className="font-semibold text-sol-deep hover:text-sol-forest hover:underline underline-offset-4">
                  개인정보처리방침
                </Link>
                <span aria-hidden="true">·</span>
                <Link href="/terms" className="hover:text-sol-forest hover:underline underline-offset-4">
                  이용약관
                </Link>
              </div>
              <p className="font-mono text-[11px] text-sol-muted">{c.copyright}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
