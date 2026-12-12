'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';
import { KufpaLockup } from '@/components/KufpaLogo';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const supabase = createClient();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      setLoading(false);
      setError('이메일 또는 비밀번호를 확인해주세요.');
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .maybeSingle();

    setLoading(false);

    const p = profile as { is_staff?: boolean; role?: string } | null;
    const isStaff = p
      ? p.is_staff === undefined
        ? true
        : Boolean(p.is_staff) || p.role === 'admin'
      : false;

    const rawNext = new URLSearchParams(window.location.search).get('next') ?? '';
    const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '';

    if (!isStaff) {
      const target = safeNext && !safeNext.startsWith('/intranet') ? safeNext : '/mypage';
      router.push(target);
    } else {
      router.push(safeNext || '/intranet');
    }
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-sol-mint bg-sol-surface p-8 shadow-[0_16px_40px_-24px_rgba(27,67,50,0.3)]">
        <div className="border-b border-sol-border pb-5">
          <KufpaLockup variant="color" lang="en" size="sm" />
          <h1 className="sr-only">사단법인 한국도시숲진흥협회 임직원 전자결재 로그인</h1>
          <p className="mt-3 text-sm text-sol-muted">회원 · 임직원 포털 로그인</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-sol-muted">
              이메일
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-sol-muted">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl border border-sol-crimson/30 bg-sol-crimson-soft px-3.5 py-2 text-xs text-sol-crimson">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-sol-forest py-2.5 text-sm font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep disabled:opacity-50"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-sol-border pt-4 text-xs">
          <Link href="/" className="font-medium text-sol-muted hover:text-sol-forest hover:underline underline-offset-4">
            ← 홈페이지로 돌아가기
          </Link>
          <Link href="/signup" className="font-semibold text-sol-forest hover:underline underline-offset-4">
            일반회원 가입하기 →
          </Link>
        </div>
      </div>
    </div>
  );
}
