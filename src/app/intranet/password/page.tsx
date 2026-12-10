'use client';

import { useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-browser';

const INPUT_CLS =
  'mt-1.5 w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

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
    const { data: { user } } = await supabase.auth.getUser();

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
      <div className="flex items-center justify-between">
        <Link
          href="/intranet"
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-muted transition-colors hover:border-sol-forest hover:text-sol-forest"
        >
          ← 결재함으로
        </Link>
      </div>

      <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          ACCOUNT SECURITY
        </p>
        <h1 className="mt-1 text-xl font-bold text-sol-deep">비밀번호 변경</h1>
        <p className="mt-1.5 text-xs text-sol-muted">
          현재 비밀번호를 확인한 뒤 새 비밀번호로 변경합니다.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="current-password" className="block text-xs font-semibold text-sol-muted">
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
            <label htmlFor="new-password" className="block text-xs font-semibold text-sol-muted">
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
            <label htmlFor="confirm-password" className="block text-xs font-semibold text-sol-muted">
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
            <p role="alert" className="rounded-xl border border-sol-crimson/30 bg-sol-crimson-soft px-3.5 py-2 text-xs text-sol-crimson">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="rounded-xl border border-sol-forest/30 bg-sol-mint/35 px-3.5 py-2 text-xs font-medium text-sol-deep">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-sol-forest py-2.5 text-sm font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep disabled:opacity-50"
          >
            {loading ? '변경 중...' : '비밀번호 변경'}
          </button>
        </form>
      </section>
    </div>
  );
}
