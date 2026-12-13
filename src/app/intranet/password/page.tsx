'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';

const INPUT_CLS =
  'mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[16px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

export default function PasswordChangePage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 6) {
      setError('새 비밀번호는 6자 이상이어야 합니다.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('새 비밀번호와 확인 입력이 일치하지 않습니다.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('현재 비밀번호와 다른 비밀번호를 입력해주세요.');
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user?.email) {
      setLoading(false);
      setError('로그인 정보를 확인할 수 없습니다. 다시 로그인해주세요.');
      return;
    }

    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (verifyErr) {
      setLoading(false);
      setError('현재 비밀번호가 올바르지 않습니다.');
      return;
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setLoading(false);

    if (updateErr) {
      setError(`비밀번호 변경 실패: ${updateErr.message}`);
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSuccess('비밀번호가 성공적으로 변경되었습니다.');
  }

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div>
        <Link
          href="/intranet"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
        >
          ← 결재함으로
        </Link>
      </div>

      <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8">
        <h1 className="border-b border-[#d8ddd9] pb-3 text-[22px] font-bold text-[#222222]">
          비밀번호 변경
        </h1>
        <p className="mt-2 text-[14px] text-[#555e59]">
          현재 비밀번호를 확인한 뒤 새 비밀번호로 변경합니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="current-password" className="block text-[14px] font-semibold text-[#222222]">
              현재 비밀번호
            </label>
            <input
              id="current-password"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="new-password" className="block text-[14px] font-semibold text-[#222222]">
              새 비밀번호 (6자 이상)
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="6자 이상 입력"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-[14px] font-semibold text-[#222222]">
              새 비밀번호 확인
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={INPUT_CLS}
            />
          </div>

          {error && (
            <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] px-3.5 py-2.5 text-[14px] text-[#9e2a2b]">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-3.5 py-2.5 text-[14px] font-medium text-[#1b4d35]">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-[6px] bg-[#1b4d35] text-[16px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
          >
            {loading ? '변경 중...' : '비밀번호 변경'}
          </button>
        </form>
      </section>
    </div>
  );
}
