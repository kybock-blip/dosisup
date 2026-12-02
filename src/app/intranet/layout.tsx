import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';

export const dynamic = 'force-dynamic';

export default async function IntranetLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('name, position, role')
    .eq('id', user.id)
    .single();

  async function signOut() {
    'use server';
    const sb = await createClient();
    await sb.auth.signOut();
    redirect('/login');
  }

  return (
    <div className="min-h-screen">
      <header className="no-print sticky top-0 z-20 border-b border-rule bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/intranet" className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-flex h-7 w-7 items-center justify-center border border-ink bg-forest font-serif text-xs font-semibold text-surface"
              >
                林
              </span>
              <span className="font-serif text-base font-bold text-ink">
                전자결재
              </span>
              <span className="hidden font-mono text-[10px] tracking-wider text-muted uppercase sm:inline">
                KUFPA INTRANET
              </span>
            </Link>

            <nav aria-label="전자결재 메뉴" className="flex items-center gap-5 text-sm">
              <Link href="/intranet" className="text-ink hover:text-forest">
                결재함
              </Link>
              <Link
                href="/intranet/new"
                className="font-semibold text-forest underline-offset-4 hover:underline"
              >
                + 기안 작성
              </Link>
              {profile?.role === 'admin' && (
                <Link href="/intranet/admin" className="text-ink hover:text-forest">
                  관리
                </Link>
              )}
              <Link href="/" className="font-mono text-xs text-muted hover:text-ink">
                홈페이지 ↗
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-mono text-muted">
              {profile?.name ?? user.email} · {profile?.position ?? '담당자'}
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="border border-rule bg-surface px-3 py-1 font-mono text-xs text-ink transition-colors hover:border-ink hover:bg-recess"
              >
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">{children}</main>
    </div>
  );
}
