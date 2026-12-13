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
    <div className="flex min-h-screen items-center justify-center bg-[#f6f7f6] px-4 py-12">
      <div className="w-full max-w-md rounded-[4px] border border-[#d8ddd9] bg-white p-8">
        <div className="border-b border-[#d8ddd9] pb-5">
          <KufpaLockup variant="color" lang="en" size="sm" />
          <h1 className="sr-only">사단법인 한국도시숲진흥협회 회원 · 임직원 포털 로그인</h1>
          <p className="mt-3 text-[15px] text-[#555e59]">회원 · 임직원 포털 로그인</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="email" className="block text-[14px] font-semibold text-[#222222]">
              이메일
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-[14px] font-semibold text-[#222222]">
              비밀번호
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-3.5 py-2.5 text-[14px] text-[#9e2a2b]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[#1b4d35] text-[16px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
          >
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#d8ddd9] pt-4 text-[14px]">
          <Link href="/" className="inline-flex min-h-[44px] items-center font-medium text-[#555e59] hover:text-[#1b4d35] hover:underline underline-offset-4">
            ← 홈페이지로 돌아가기
          </Link>
          <Link href="/signup" className="inline-flex min-h-[44px] items-center font-semibold text-[#1b4d35] hover:underline underline-offset-4">
            일반회원 가입하기 →
          </Link>
        </div>
      </div>
    </div>
  );
}
