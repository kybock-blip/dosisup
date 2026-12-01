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
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-xs font-bold text-white">
              숲
            </span>
            <div>
              <div className="text-base font-bold leading-tight text-emerald-950">
                사단법인 한국도시숲진흥협회
              </div>
              <div className="text-[11px] text-stone-400">
                Korea Urban Forest Promotion Association
              </div>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-stone-700">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  active === item.href
                    ? 'font-semibold text-emerald-800'
                    : 'hover:text-emerald-700'
                }
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/intranet"
              className="rounded-md bg-emerald-800 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              임직원 전자결재
            </Link>
          </nav>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-stone-200 bg-white py-10 text-xs text-stone-500">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-3">
          <div className="sm:col-span-2 space-y-1.5">
            <p className="text-sm font-bold text-stone-800">사단법인 한국도시숲진흥협회</p>
            <p>주사무소: 경기도 수원시 (법인 설립 허가 후 상세 주소 업데이트 예정)</p>
            <p>근거 법령: 「도시숲 등의 조성 및 관리에 관한 법률」에 따른 비영리 사단법인</p>
            <p className="text-stone-400">
              본 협회의 수입과 잉여금은 회원에게 배분하지 않고 전액 목적사업과 공익활동에 사용됩니다.
            </p>
          </div>
          <div className="flex flex-col justify-between gap-2 sm:items-end">
            <div className="flex gap-4 text-stone-600">
              <Link href="/about" className="hover:underline">정관·조직</Link>
              <Link href="/programs" className="hover:underline">사업계획</Link>
              <Link href="/membership" className="hover:underline">회원안내</Link>
            </div>
            <p className="text-stone-400">
              © {new Date().getFullYear()} 한국도시숲진흥협회. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
