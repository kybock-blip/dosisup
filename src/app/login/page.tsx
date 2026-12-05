'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';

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
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);

    if (authError) {
      setError('이메일 또는 비밀번호를 확인해주세요.');
      return;
    }
    router.push('/intranet');
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-sol-mint bg-sol-surface p-8 shadow-[0_16px_40px_-24px_rgba(27,67,50,0.3)]">
        <div className="border-b border-sol-border pb-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-recess px-3 py-1 font-[family-name:var(--font-display)] text-[11px] font-bold text-sol-forest">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            KUFPA INTRANET
          </div>
          <h1 className="mt-3 text-2xl font-bold text-sol-deep">한국도시숲진흥협회</h1>
          <p className="mt-1 text-sm text-sol-muted">임직원 전자결재 시스템 로그인</p>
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

        <div className="mt-6 border-t border-sol-border pt-4 text-center">
          <Link href="/" className="text-xs font-medium text-sol-muted hover:text-sol-forest hover:underline underline-offset-4">
            ← 홈페이지로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}
