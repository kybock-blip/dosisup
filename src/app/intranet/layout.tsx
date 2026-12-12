import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import { KufpaSymbol } from '@/components/KufpaLogo';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '임직원 전자결재',
  robots: { index: false, follow: false },
};

export default async function IntranetLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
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

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-20 border-b border-sol-border bg-sol-bg/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/intranet" className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sol-forest p-1.5"
              >
                <KufpaSymbol variant="reverse" className="h-full w-full" />
              </span>
              <span className="text-base font-bold text-sol-deep">전자결재</span>
              <span className="hidden rounded-full bg-sol-recess px-2.5 py-0.5 font-[family-name:var(--font-display)] text-[10px] font-semibold text-sol-forest sm:inline">
                KUFPA
              </span>
            </Link>

            <nav aria-label="전자결재 메뉴" className="flex flex-wrap items-center gap-2 text-sm font-medium">
              <Link
                href="/intranet"
                className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
              >
                결재함
              </Link>
              <Link
                href="/intranet/new"
                className="rounded-full bg-sol-sun px-3.5 py-1 text-xs font-bold text-sol-deep transition-colors hover:bg-[#ffe14a]"
              >
                + 기안 작성
              </Link>
              {profile?.role === 'admin' && (
                <>
                  <Link
                    href="/intranet/admin"
                    className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
                  >
                    관리
                  </Link>
                  <Link
                    href="/intranet/admin/boards"
                    className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
                  >
                    게시판 관리
                  </Link>
                  <Link
                    href="/intranet/admin/events"
                    className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
                  >
                    교육·행사
                  </Link>
                  <Link
                    href="/intranet/admin/members"
                    className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
                  >
                    회원 관리
                  </Link>
                  <Link
                    href="/intranet/admin/accounting"
                    className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
                  >
                    회계·예산
                  </Link>
                  <Link
                    href="/intranet/admin/site"
                    className="rounded-full px-3.5 py-1 text-sol-deep transition-colors hover:bg-sol-recess"
                  >
                    홈페이지 편집
                  </Link>
                </>
              )}
              <Link
                href="/"
                className="rounded-full px-3 py-1 text-xs text-sol-muted hover:text-sol-forest"
              >
                홈페이지 ↗
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-medium text-sol-muted">
              {profile?.name ?? user.email} ({profile?.position ?? '담당자'})
            </span>
            <Link
              href="/intranet/password"
              className="rounded-full border border-sol-border bg-sol-surface px-3.5 py-1 text-xs font-medium text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
            >
              비밀번호 변경
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-full border border-sol-border bg-sol-surface px-3.5 py-1 text-xs font-medium text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
              >
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 print:m-0 print:max-w-none print:p-0">{children}</main>
    </div>
  );
}
