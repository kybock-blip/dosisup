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
  'min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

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
      className="space-y-6 rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d8ddd9] pb-4">
        <div>
          <h2 className="text-[20px] font-bold text-[#222222]">임직원 계정·직책·권한 관리</h2>
          <p className="mt-1 text-[14px] text-[#555e59]">
            직책에 &quot;국장&quot;, &quot;이사장&quot;을 입력하면 기안 시 기본 결재선(국장 → 이사장)으로 자동 선택됩니다.
          </p>
        </div>
        <Link
          href="/intranet/admin/members"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0]"
        >
          전체 회원·가입승인·분과 관리 →
        </Link>
      </div>

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-[4px] border px-4 py-3 text-[15px] ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#222222]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* 신규 임직원 계정 생성 */}
      <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5">
        <h3 className="text-[16px] font-bold text-[#222222]">신규 임직원 계정 생성</h3>

        {!hasAdminKey && (
          <p
            role="status"
            className="mt-2.5 rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#7a4f0b]"
          >
            계정 생성·삭제 기능을 사용하려면 로컬 <code>.env.local</code>과 Vercel 환경변수에{' '}
            <code>SUPABASE_SERVICE_ROLE_KEY</code>를 설정한 뒤 다시 배포해야 합니다.
          </p>
        )}

        <form ref={createFormRef} action={handleCreate} className="mt-4 grid gap-3 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label htmlFor="new-email" className="block text-[14px] font-semibold text-[#222222]">
              이메일
            </label>
            <input
              id="new-email"
              name="email"
              type="email"
              required
              placeholder="name@example.com"
              className={`mt-1 w-full ${FIELD_CLS}`}
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-password" className="block text-[14px] font-semibold text-[#222222]">
              초기 비밀번호 (6자 이상)
            </label>
            <input
              id="new-password"
              name="password"
              type="password"
              required
              minLength={6}
              placeholder="6자 이상 입력"
              className={`mt-1 w-full ${FIELD_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="new-name" className="block text-[14px] font-semibold text-[#222222]">
              이름
            </label>
            <input
              id="new-name"
              name="name"
              type="text"
              required
              placeholder="홍길동"
              className={`mt-1 w-full ${FIELD_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="new-position" className="block text-[14px] font-semibold text-[#222222]">
              직책
            </label>
            <input
              id="new-position"
              name="position"
              type="text"
              defaultValue="담당자"
              placeholder="담당자/국장/이사장"
              className={`mt-1 w-full ${FIELD_CLS}`}
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3 sm:col-span-6">
            <div>
              <label htmlFor="new-role" className="block text-[14px] font-semibold text-[#222222]">
                권한
              </label>
              <select
                id="new-role"
                name="role"
                defaultValue="member"
                className={`mt-1 ${FIELD_CLS}`}
              >
                <option value="member">일반</option>
                <option value="admin">관리자</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={isPending || !hasAdminKey}
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
            >
              {isPending ? '처리 중...' : '계정 생성'}
            </button>
          </div>
        </form>
      </div>

      {/* 기존 임직원 직책·권한 수정 및 삭제 */}
      <div className="divide-y divide-[#d8ddd9]">
        {members.map((m) => {
          const isSelf = m.id === currentUserId;
          return (
            <div
              key={m.id}
              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
            >
              <form
                action={handleUpdate}
                className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5"
              >
                <input type="hidden" name="id" value={m.id} />
                {m.email && (
                  <span className="w-full truncate font-mono text-[14px] text-[#555e59] sm:w-48" title={m.email}>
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
                    className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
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
                  className="min-h-[44px] self-start px-2 text-[14px] font-semibold text-[#9e2a2b] underline-offset-4 hover:underline disabled:opacity-50 sm:self-center"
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
