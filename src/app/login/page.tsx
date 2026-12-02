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
      <div className="w-full max-w-md border border-rule border-t-2 border-t-forest bg-surface p-8">
        <div className="border-b border-rule pb-5">
          <p className="font-mono text-[11px] font-semibold tracking-widest text-forest uppercase">
            KUFPA · INTRANET ACCESS
          </p>
          <h1 className="mt-2 font-serif text-2xl font-bold text-ink">
            한국도시숲진흥협회
          </h1>
          <p className="mt-1 text-sm text-muted">임직원 전자결재 시스템 로그인</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="block font-mono text-xs font-medium text-muted uppercase">
              이메일
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-surface focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="block font-mono text-xs font-medium text-muted uppercase">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full border border-rule bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-forest focus:bg-surface focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="border-l-2 border-crimson bg-crimson-soft px-3 py-2 text-xs text-crimson">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-forest bg-forest py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-forest-hover disabled:opacity-50"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="mt-6 border-t border-rule pt-4 text-center">
          <Link href="/" className="font-mono text-xs text-muted hover:text-forest hover:underline underline-offset-4">
            ← 홈페이지로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  );
}
