import Link from 'next/link';

const NAV = [
  { href: '/about', code: '01', label: '협회소개' },
  { href: '/programs', code: '02', label: '주요사업' },
  { href: '/membership', code: '03', label: '회원·공지' },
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
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-ink focus:bg-surface focus:px-3 focus:py-1.5 focus:text-xs focus:font-semibold focus:text-ink"
      >
        본문 바로가기
      </a>
      <header className="sticky top-0 z-20 border-b border-rule bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link href="/" className="group flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-8 w-8 items-center justify-center border border-ink bg-forest font-serif text-sm font-semibold text-surface transition-colors group-hover:bg-forest-hover"
            >
              林
            </span>
            <div>
              <div className="text-[15px] font-bold tracking-tight text-ink">
                사단법인 한국도시숲진흥협회
              </div>
              <div className="font-mono text-[10px] tracking-wider text-muted uppercase">
                Korea Urban Forest Promotion Association
              </div>
            </div>
          </Link>

          <nav aria-label="주 메뉴" className="flex flex-wrap items-center gap-6 text-sm">
            {NAV.map((item) => {
              const isActive = active === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`border-b-2 py-1 transition-colors ${
                    isActive
                      ? 'border-forest font-semibold text-forest'
                      : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  <span className="mr-1.5 font-mono text-[11px] opacity-65">{item.code}</span>
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/intranet"
              className="border border-ink bg-ink px-3.5 py-1.5 font-mono text-xs font-medium tracking-tight text-surface transition-colors hover:bg-forest hover:border-forest"
            >
              임직원 전자결재
            </Link>
          </nav>
        </div>
      </header>

      <div id="main-content" className="flex-1">{children}</div>

      <footer className="mt-20 border-t-2 border-rule-strong bg-surface text-xs text-muted">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <div className="grid gap-8 sm:grid-cols-12">
            <div className="space-y-2 sm:col-span-7">
              <p className="font-mono text-[11px] tracking-wider text-forest uppercase">
                KUFPA · Non-Profit Public Interest Corporation
              </p>
              <p className="font-serif text-base font-bold text-ink">
                사단법인 한국도시숲진흥협회
              </p>
              <dl className="mt-3 space-y-1 text-xs leading-relaxed">
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-mono text-ink/70">OFFICE</dt>
                  <dd>경기도 수원시 (법인 설립 허가 후 상세 도로명주소 공지)</dd>
                </div>
                <div className="flex flex-wrap gap-x-2">
                  <dt className="font-mono text-ink/70">STATUTE</dt>
                  <dd>「도시숲 등의 조성 및 관리에 관한 법률」에 따른 비영리 사단법인</dd>
                </div>
              </dl>
              <p className="pt-2 text-[11px] text-muted/85">
                본 협회의 수입과 잉여금은 회원에게 배분하지 않고 전액 목적사업과 공익활동에 사용됩니다.
              </p>
            </div>

            <div className="flex flex-col justify-between gap-6 border-t border-rule pt-6 sm:col-span-5 sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-8">
              <div className="flex flex-wrap gap-5 font-medium text-ink">
                <Link href="/about" className="hover:text-forest hover:underline underline-offset-4">
                  정관·조직
                </Link>
                <Link href="/programs" className="hover:text-forest hover:underline underline-offset-4">
                  사업계획
                </Link>
                <Link href="/membership" className="hover:text-forest hover:underline underline-offset-4">
                  회원안내
                </Link>
                <Link href="/intranet" className="hover:text-forest hover:underline underline-offset-4">
                  전자결재
                </Link>
              </div>
              <p className="font-mono text-[11px] text-muted">
                © {new Date().getFullYear()} KUFPA. ALL RIGHTS RESERVED.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
