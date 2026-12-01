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
    <div className="min-h-screen bg-stone-50">
      <header className="no-print border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-5">
            <Link href="/intranet" className="font-bold text-emerald-900">
              한국도시숲진흥협회 전자결재
            </Link>
            <nav className="flex items-center gap-4 text-sm text-stone-700">
              <Link href="/intranet" className="hover:text-emerald-700">결재함</Link>
              <Link href="/intranet/new" className="font-medium text-emerald-800 hover:underline">
                + 기안 작성
              </Link>
              {profile?.role === 'admin' && (
                <Link href="/intranet/admin" className="hover:text-emerald-700">관리</Link>
              )}
              <Link href="/" className="text-stone-400 hover:text-stone-600">홈페이지</Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-stone-600">
              {profile?.name ?? user.email} ({profile?.position ?? '담당자'})
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded border border-stone-300 px-2.5 py-1 text-xs text-stone-600 hover:bg-stone-100"
              >
                로그아웃
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
