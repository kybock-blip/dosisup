import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import { KufpaSymbol } from '@/components/KufpaLogo';
import { IntranetMobileMenu, type IntranetNavLink } from '@/components/intranet/IntranetMobileMenu';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '임직원 전자결재',
  robots: { index: false, follow: false },
};

export default async function IntranetLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  const p = profile as { name?: string; position?: string; role?: string; is_staff?: boolean } | null;
  if (p && p.is_staff === false && p.role !== 'admin') {
    redirect('/mypage');
  }

  async function signOut() {
    'use server';
    const sb = await createClient();
    await sb.auth.signOut();
    redirect('/login');
  }

  const userLabel = `${profile?.name ?? user.email} (${profile?.position ?? '담당자'})`;
  const navLinks: IntranetNavLink[] = [
    { href: '/intranet', label: '결재함' },
    { href: '/intranet/new', label: '기안 작성' },
    ...(profile?.role === 'admin'
      ? [
          { href: '/intranet/admin', label: '관리자' },
          { href: '/intranet/admin/governance', label: '법인 행정' },
          { href: '/intranet/admin/boards', label: '게시판 관리' },
          { href: '/intranet/admin/events', label: '교육·행사' },
          { href: '/intranet/admin/members', label: '회원 관리' },
          { href: '/intranet/admin/accounting', label: '회계·예산' },
          { href: '/intranet/admin/activities', label: '공익활동' },
          { href: '/intranet/admin/site', label: '홈페이지 편집' },
        ]
      : []),
    { href: '/', label: '홈페이지 ↗' },
    { href: '/intranet/password', label: '비밀번호 변경' },
  ];

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#222222]">
      <header className="no-print sticky top-0 z-20 border-b border-[#d8ddd9] bg-white">
        {/* 데스크톱 유틸리티 바 */}
        <div className="hidden border-b border-[#d8ddd9] bg-[#f6f7f6] lg:block">
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-8 py-1.5 text-[14px] text-[#555e59]">
            <span>사단법인 한국도시숲진흥협회 · 임직원 전자결재 시스템</span>
            <div className="flex items-center gap-4">
              <span className="font-medium text-[#222222]">{userLabel}</span>
              <span aria-hidden="true" className="text-[#d8ddd9]">|</span>
              <Link href="/" className="text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4">
                홈페이지 ↗
              </Link>
              <span aria-hidden="true" className="text-[#d8ddd9]">|</span>
              <Link
                href="/intranet/password"
                className="text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
              >
                비밀번호 변경
              </Link>
              <span aria-hidden="true" className="text-[#d8ddd9]">|</span>
              <form action={signOut}>
                <button
                  type="submit"
                  className="font-medium text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
                >
                  로그아웃
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* 주 헤더 바 */}
        <div className="mx-auto flex min-h-[64px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/intranet" className="flex shrink-0 items-center gap-2.5 py-2">
            <KufpaSymbol variant="color" className="h-8 w-8 shrink-0" />
            <span className="text-[17px] font-bold tracking-tight text-[#222222]">전자결재</span>
          </Link>

          <nav aria-label="전자결재 메뉴" className="hidden items-center gap-4 text-[14px] lg:flex">
            <Link
              href="/intranet"
              className="inline-flex min-h-[44px] items-center font-medium text-[#222222] hover:text-[#1b4d35]"
            >
              결재함
            </Link>
            <Link
              href="/intranet/new"
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white hover:bg-[#143b28]"
            >
              기안 작성
            </Link>
            {profile?.role === 'admin' && (
              <>
                <Link
                  href="/intranet/admin"
                  className="inline-flex min-h-[44px] items-center font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  관리자
                </Link>
                <Link
                  href="/intranet/admin/governance"
                  className="inline-flex min-h-[44px] items-center font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  법인 행정
                </Link>
                <Link
                  href="/intranet/admin/boards"
                  className="inline-flex min-h-[44px] items-center font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  게시판
                </Link>
                <Link
                  href="/intranet/admin/events"
                  className="inline-flex min-h-[44px] items-center font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  교육·행사
                </Link>
                <Link
                  href="/intranet/admin/members"
                  className="inline-flex min-h-[44px] items-center font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  회원 관리
                </Link>
                <Link
                  href="/intranet/admin/accounting"
                  className="inline-flex min-h-[44px] items-center whitespace-nowrap font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  회계·예산
                </Link>
                <Link
                  href="/intranet/admin/activities"
                  className="inline-flex min-h-[44px] items-center whitespace-nowrap font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  공익활동
                </Link>
                <Link
                  href="/intranet/admin/site"
                  className="inline-flex min-h-[44px] items-center whitespace-nowrap font-medium text-[#222222] hover:text-[#1b4d35]"
                >
                  홈페이지 편집
                </Link>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 lg:hidden">
            <form action={signOut}>
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] font-medium text-[#222222] hover:bg-[#f6f7f6]"
              >
                로그아웃
              </button>
            </form>
            <IntranetMobileMenu links={navLinks} userLabel={userLabel} />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 print:m-0 print:max-w-none print:p-0">
        {children}
      </main>
    </div>
  );
}
