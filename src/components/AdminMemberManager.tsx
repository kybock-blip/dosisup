'use client';

import { useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  createMemberAction,
  deleteMemberAction,
  updateMemberAction,
  type ActionResult,
} from '@/app/intranet/admin/actions';
import type { Profile } from '@/lib/types';

export type MemberRow = Profile & { email?: string };

interface Props {
  members: MemberRow[];
  currentUserId: string;
  hasAdminKey: boolean;
}

const FIELD_CLS =
  'rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function AdminMemberManager({ members, currentUserId, hasAdminKey }: Props) {
  const router = useRouter();
  const createFormRef = useRef<HTMLFormElement>(null);
  const [feedback, setFeedback] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCreate(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await createMemberAction(formData);
      setFeedback(res);
      if (res.ok) {
        createFormRef.current?.reset();
        router.refresh();
      }
    });
  }

  function handleUpdate(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateMemberAction(formData);
      setFeedback(res);
      if (res.ok) {
        router.refresh();
      }
    });
  }

  function handleDelete(m: MemberRow) {
    const label = m.email ? `${m.name} (${m.email})` : m.name;
    if (!window.confirm(`${label} 계정을 삭제하시겠습니까? 삭제 후에는 복구할 수 없습니다.`)) {
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteMemberAction(m.id);
      setFeedback(res);
      if (res.ok) {
        router.refresh();
      }
    });
  }

  return (
    <section
      id="staff-accounts"
      className="space-y-6 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            PERSONNEL &amp; ROLES
          </p>
          <h1 className="mt-1 text-xl font-bold text-sol-deep">임직원 계정·직책·권한 관리</h1>
          <p className="mt-1.5 text-xs text-sol-muted">
            직책에 &quot;국장&quot;, &quot;이사장&quot;을 입력하면 기안 시 기본 결재선(국장 → 이사장)으로 자동 선택됩니다.
          </p>
        </div>
        <Link
          href="/intranet/admin/members"
          className="rounded-full border border-sol-forest bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-mint/40"
        >
          전체 회원·가입승인·분과 관리 →
        </Link>
      </div>

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-2xl border px-4 py-2.5 text-sm ${
            feedback.ok
              ? 'border-sol-forest/30 bg-sol-mint/35 text-sol-deep'
              : 'border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* 신규 임직원 계정 생성 */}
      <div className="rounded-2xl border border-sol-mint/70 bg-sol-bg/70 p-5">
        <h2 className="text-sm font-bold text-sol-deep">신규 임직원 계정 생성</h2>

        {!hasAdminKey && (
          <p
            role="status"
            className="mt-2.5 rounded-xl border border-sol-amber/30 bg-sol-sun-soft px-3.5 py-2.5 text-xs leading-relaxed text-sol-amber"
          >
            계정 생성·삭제 기능을 사용하려면 로컬 <code>.env.local</code>과 Vercel 환경변수에{' '}
            <code>SUPABASE_SERVICE_ROLE_KEY</code>를 설정한 뒤 다시 배포해야 합니다.
          </p>
        )}

        <form ref={createFormRef} action={handleCreate} className="mt-4 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label htmlFor="new-email" className="block text-xs font-semibold text-sol-muted">
              이메일
            </label>
            <input
              id="new-email"
              name="email"
              type="email"
              required
              placeholder="name@example.com"
              className={`mt-1 w-full bg-sol-surface ${FIELD_CLS}`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-password" className="block text-xs font-semibold text-sol-muted">
              초기 비밀번호 (6자 이상)
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              required
              minLength={6}
              placeholder="6자 이상 입력"
              className={`mt-1 w-full bg-sol-surface ${FIELD_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="new-name" className="block text-xs font-semibold text-sol-muted">
              이름
            </label>
            <input
              id="new-name"
              name="name"
              type="text"
              required
              placeholder="홍길동"
              className={`mt-1 w-full bg-sol-surface ${FIELD_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="new-position" className="block text-xs font-semibold text-sol-muted">
              직책
            </label>
            <input
              id="new-position"
              name="position"
              type="text"
              defaultValue="담당자"
              placeholder="담당자/국장/이사장"
              className={`mt-1 w-full bg-sol-surface ${FIELD_CLS}`}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 sm:col-span-6">
            <div>
              <label htmlFor="new-role" className="block text-xs font-semibold text-sol-muted">
                권한
              </label>
              <select
                id="new-role"
                name="role"
                defaultValue="member"
                className={`mt-1 bg-sol-surface ${FIELD_CLS}`}
              >
                <option value="member">일반</option>
                <option value="admin">관리자</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={isPending || !hasAdminKey}
              className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
            >
              {isPending ? '처리 중...' : '계정 생성'}
            </button>
          </div>
        </form>
      </div>

      {/* 기존 임직원 직책·권한 수정 및 삭제 */}
      <div className="divide-y divide-sol-border">
        {members.map((m) => {
          const isSelf = m.id === currentUserId;
          return (
            <div
              key={m.id}
              className="flex flex-col gap-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <form
                action={handleUpdate}
                className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5"
              >
                <input type="hidden" name="id" value={m.id} />
                {m.email && (
                  <span className="w-full truncate font-mono text-xs text-sol-muted sm:w-48" title={m.email}>
                    {m.email}
                  </span>
                )}
                <input
                  name="name"
                  aria-label="이름"
                  required
                  defaultValue={m.name}
                  className={`w-full sm:w-32 ${FIELD_CLS}`}
                />
                <input
                  name="position"
                  aria-label="직책"
                  defaultValue={m.position}
                  placeholder="직책 (담당자/국장/이사장)"
                  className={`w-full sm:w-40 ${FIELD_CLS}`}
                />
                <div className="flex items-center gap-2">
                  <select
                    name="role"
                    aria-label="권한"
                    defaultValue={m.role}
                    className={`flex-1 sm:flex-none ${FIELD_CLS}`}
                  >
                    <option value="member">일반</option>
                    <option value="admin">관리자</option>
                  </select>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep disabled:opacity-50"
                  >
                    저장
                  </button>
                </div>
              </form>

              {!isSelf && hasAdminKey && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(m)}
                  className="self-start text-xs font-semibold text-sol-crimson underline-offset-4 hover:underline disabled:opacity-50 sm:self-center"
                >
                  계정 삭제
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
