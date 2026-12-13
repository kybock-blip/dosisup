import Link from 'next/link';
import { KufpaSymbol } from '@/components/KufpaLogo';
import { PublicMobileMenu } from '@/components/PublicMobileMenu';
import { getActiveBoards, getViewerContext } from '@/lib/boards-server';
import { getSiteContent, type CommonContent } from '@/lib/site-content';

const NAV = [
  { href: '/about', label: '협회소개' },
  { href: '/programs', label: '목적사업' },
  { href: '/events', label: '교육·행사' },
  { href: '/boards', label: '자료실' },
  { href: '/membership', label: '회원·문의' },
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
  const isLoggedIn = Boolean(viewer.userId);
  const isStaff = Boolean(viewer.userId && (viewer.isStaff || viewer.role === 'admin'));

  const navWithState = NAV.map((item) => ({
    ...item,
    isActive:
      item.href === '/boards'
        ? Boolean(active?.startsWith('/boards'))
        : item.href === '/events'
        ? Boolean(active?.startsWith('/events'))
        : active === item.href,
  }));

  const publicBoards = boards.filter((b) => b.read_scope === 'public');

  return (
    <div className="flex min-h-screen flex-col bg-[#ffffff] text-[#222222]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[4px] focus:border focus:border-[#1b4d35] focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#222222]"
      >
        본문 바로가기
      </a>

      <header className="sticky top-0 z-20 border-b border-[#d8ddd9] bg-white">
        {/* 데스크톱 유틸리티 바 */}
        <div className="hidden border-b border-[#d8ddd9] bg-[#f6f7f6] md:block">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-8 py-1.5 text-[14px] text-[#555e59]">
            <span>비영리 사단법인 설립 추진 중</span>
            <div className="flex items-center gap-4">
              {isLoggedIn ? (
                <>
                  <Link
                    href="/mypage"
                    className={`hover:text-[#1b4d35] hover:underline underline-offset-4 ${
                      active === '/mypage' ? 'font-bold text-[#1b4d35]' : 'text-[#222222]'
                    }`}
                  >
                    마이페이지
                  </Link>
                  {isStaff && (
                    <>
                      <span aria-hidden="true" className="text-[#d8ddd9]">|</span>
                      <Link
                        href="/intranet"
                        className="font-semibold text-[#1b4d35] hover:underline underline-offset-4"
                      >
                        임직원 전자결재
                      </Link>
                    </>
                  )}
                </>
              ) : (
                <>
                  <Link href="/login" className="text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4">
                    로그인
                  </Link>
                  <span aria-hidden="true" className="text-[#d8ddd9]">|</span>
                  <Link href="/signup" className="text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4">
                    회원가입
                  </Link>
                  <span aria-hidden="true" className="text-[#d8ddd9]">|</span>
                  <Link
                    href="/intranet"
                    className="font-semibold text-[#1b4d35] hover:underline underline-offset-4"
                  >
                    임직원 전자결재
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 주 헤더 바 */}
        <div className="mx-auto flex min-h-[72px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3 py-2">
            <KufpaSymbol variant="color" className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <div className="truncate text-[16px] font-bold tracking-tight text-[#222222] sm:text-[17px]">
                {c.orgName}
              </div>
              <div className="truncate text-[12px] text-[#555e59]">
                {c.orgNameEn}
              </div>
            </div>
          </Link>

          <nav aria-label="주 메뉴" className="hidden items-center gap-8 md:flex">
            {navWithState.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.isActive ? 'page' : undefined}
                className={`inline-flex min-h-[44px] items-center border-b-2 text-[16px] transition-colors ${
                  item.isActive
                    ? 'border-[#1b4d35] font-bold text-[#1b4d35]'
                    : 'border-transparent font-medium text-[#222222] hover:text-[#1b4d35]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <PublicMobileMenu
            navItems={navWithState}
            isLoggedIn={isLoggedIn}
            isStaff={isStaff}
            active={active}
          />
        </div>
      </header>

      <div id="main-content" className="flex-1">{children}</div>

      <footer className="border-t border-[#d8ddd9] bg-[#f6f7f6] text-[14px] text-[#555e59]">
        <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-8">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#d8ddd9] pb-6 text-[15px]">
            <Link
              href="/privacy"
              className="inline-flex min-h-[44px] items-center font-bold text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
            >
              개인정보처리방침
            </Link>
            <Link
              href="/terms"
              className="inline-flex min-h-[44px] items-center text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
            >
              이용약관
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
            >
              정관·조직
            </Link>
            <Link
              href="/ci"
              className="inline-flex min-h-[44px] items-center text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
            >
              CI 안내
            </Link>
            {publicBoards.some((b) => b.slug === 'resources') ? null : (
              <Link
                href="/boards/resources"
                className="inline-flex min-h-[44px] items-center text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
              >
                정보공개·자료실
              </Link>
            )}
            {publicBoards.map((b) => (
              <Link
                key={b.id}
                href={`/boards/${b.slug}`}
                className="inline-flex min-h-[44px] items-center text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
              >
                {b.slug === 'resources' ? '정보공개·자료실' : b.name}
              </Link>
            ))}
            <Link
              href="/intranet"
              className="inline-flex min-h-[44px] items-center text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
            >
              임직원 전자결재
            </Link>
          </div>

          <div className="mt-8 grid gap-8 md:grid-cols-12">
            <div className="space-y-3 md:col-span-7">
              <p className="text-[16px] font-bold text-[#222222]">{c.orgName}</p>
              <dl className="space-y-1.5 leading-relaxed">
                <div className="flex flex-wrap gap-x-3">
                  <dt className="font-semibold text-[#222222]">대표자</dt>
                  <dd>설립 추진 중 (창립총회 후 확정)</dd>
                </div>
                <div className="flex flex-wrap gap-x-3">
                  <dt className="font-semibold text-[#222222]">연락처</dt>
                  <dd>설립 허가 후 공지 예정</dd>
                </div>
                <div className="flex flex-wrap gap-x-3">
                  <dt className="font-semibold text-[#222222]">이메일</dt>
                  <dd>설립 허가 후 공지 예정</dd>
                </div>
                <div className="flex flex-wrap gap-x-3">
                  <dt className="font-semibold text-[#222222]">주사무소</dt>
                  <dd>{c.officeAddress}</dd>
                </div>
              </dl>
            </div>

            <div className="space-y-2 leading-relaxed md:col-span-5">
              <p>{c.legalBasis}</p>
              <p>관련 법령: {c.relatedLaw}</p>
              <p>{c.footerNote}</p>
              <p className="pt-2 font-mono text-[14px] text-[#555e59] tabular-nums">
                {c.copyright}
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
