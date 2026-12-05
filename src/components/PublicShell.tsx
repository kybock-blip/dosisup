import Link from 'next/link';

const NAV = [
  { href: '/about', label: '협회소개' },
  { href: '/programs', label: '주요사업' },
  { href: '/membership', label: '회원·공지' },
];

export default function PublicShell({
  active,
  children,
}: {
  active?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:border focus:border-sol-forest focus:bg-sol-surface focus:px-4 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-sol-deep"
      >
        본문 바로가기
      </a>

      <header className="sticky top-0 z-20 border-b border-sol-border/80 bg-sol-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <span
              aria-hidden="true"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sol-forest text-sol-surface shadow-sm transition-transform duration-[350ms] ease-[var(--ease-sol)] group-hover:scale-105"
            >
              <svg viewBox="0 0 28 28" className="h-6 w-6" fill="none">
                <circle cx="19.5" cy="8.5" r="3.2" fill="#FFD60A" />
                <path
                  d="M7 21C7 13.5 12.2 8.5 20.5 8.5C19.5 16 14.8 21 7 21Z"
                  fill="#95D5B2"
                  fillOpacity="0.9"
                />
                <path
                  d="M7 21C10.5 17 14 14.2 18.5 11.2"
                  stroke="#1B4332"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <div className="text-[15px] font-bold tracking-tight text-sol-deep">
                사단법인 한국도시숲진흥협회
              </div>
              <div className="font-[family-name:var(--font-display)] text-[11px] font-medium tracking-wide text-sol-muted">
                Korea Urban Forest Promotion Association
              </div>
            </div>
          </Link>

          <nav aria-label="주 메뉴" className="flex flex-wrap items-center gap-2 text-sm font-medium">
            {NAV.map((item) => {
              const isActive = active === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`rounded-full px-4 py-1.5 transition-all duration-[350ms] ease-[var(--ease-sol)] ${
                    isActive
                      ? 'bg-sol-recess font-semibold text-sol-deep ring-1 ring-sol-mint'
                      : 'text-sol-muted hover:bg-sol-recess/70 hover:text-sol-deep'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/intranet"
              className="ml-1 rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep"
            >
              임직원 전자결재
            </Link>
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
              <p className="text-base font-bold text-sol-deep">사단법인 한국도시숲진흥협회</p>
              <dl className="space-y-1 text-xs leading-relaxed">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-sol-forest">주사무소</dt>
                  <dd>경기도 수원시 (법인 설립 허가 후 상세 도로명주소 공지)</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-semibold text-sol-forest">근거 법령</dt>
                  <dd>「도시숲 등의 조성 및 관리에 관한 법률」에 따른 비영리 사단법인</dd>
                </div>
              </dl>
              <p className="pt-1 text-[11px] text-sol-muted/90">
                본 협회의 수입과 잉여금은 회원에게 배분하지 않고 전액 목적사업과 공익활동에 사용됩니다.
              </p>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-sol-border pt-6 sm:col-span-5 sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8">
              <div className="flex flex-wrap gap-4 font-medium text-sol-deep">
                <Link href="/about" className="hover:text-sol-forest hover:underline underline-offset-4">
                  정관·조직
                </Link>
                <Link href="/programs" className="hover:text-sol-forest hover:underline underline-offset-4">
                  사업계획
                </Link>
                <Link href="/membership" className="hover:text-sol-forest hover:underline underline-offset-4">
                  회원안내
                </Link>
                <Link href="/intranet" className="hover:text-sol-forest hover:underline underline-offset-4">
                  전자결재
                </Link>
              </div>
              <p className="font-mono text-[11px] text-sol-muted">
                © {new Date().getFullYear()} KUFPA. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
