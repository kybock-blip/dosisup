'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  approvePendingMemberAction,
  updateDirectoryMemberAction,
  type MemberDirResult,
} from '@/app/intranet/admin/members/actions';
import {
  FEE_STATUS_LABEL,
  MEMBER_DIVISIONS,
  MEMBER_GRADE_BADGE,
  MEMBER_GRADE_LABEL,
  SPECIALTY_OPTIONS,
  type FeeStatus,
  type FullProfile,
  type MemberGrade,
} from '@/lib/events-members';
import { formatDate } from '@/lib/types';

export type DirectoryMember = FullProfile & { email?: string };

interface Props {
  members: DirectoryMember[];
  currentUserId: string;
  membersTableReady: boolean;
}

const INPUT_CLS =
  'min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

export default function AdminMembersDirectory({
  members,
  currentUserId,
  membersTableReady,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<'all' | 'pending' | 'general' | 'staff'>('all');
  const [query, setQuery] = useState('');
  const [feedback, setFeedback] = useState<MemberDirResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const pendingMembers = members.filter((m) => m.member_grade === 'pending');
  const generalMembers = members.filter((m) => !m.is_staff);
  const staffMembers = members.filter((m) => m.is_staff);

  const tabList =
    tab === 'pending'
      ? pendingMembers
      : tab === 'general'
      ? generalMembers
      : tab === 'staff'
      ? staffMembers
      : members;

  const q = query.trim().toLowerCase();
  const visibleList = q
    ? tabList.filter((m) =>
        [m.name, m.email ?? '', m.phone, m.division, m.specialty, m.position].some((v) =>
          v.toLowerCase().includes(q),
        ),
      )
    : tabList;

  const divisionCounts = MEMBER_DIVISIONS.map((div) => ({
    name: div,
    count: members.filter((m) => m.division === div && m.member_grade !== 'pending').length,
  }));

  function handleSave(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateDirectoryMemberAction(formData);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function handleQuickApprove(id: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await approvePendingMemberAction(id, 'regular');
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {!membersTableReady && (
        <div
          role="status"
          className="rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] p-4 text-[14px] leading-relaxed text-[#7a4f0b]"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/003_events_members.sql</code>을 실행하면 일반회원 등급·분과·임직원 분리 관리가 활성화됩니다.
        </div>
      )}

      {/* 5대 분과별 현황 */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {divisionCounts.map((d) => (
          <div key={d.name} className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-4">
            <p className="text-[13px] font-semibold text-[#555e59]">{d.name}</p>
            <p className="mt-1 font-mono text-[24px] font-bold text-[#1b4d35] tabular-nums">
              {d.count}
              <span className="ml-1 font-sans text-[14px] font-normal text-[#555e59]">명</span>
            </p>
          </div>
        ))}
      </section>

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

      {/* 필터 탭 & 검색 */}
      <div className="flex flex-col gap-3 border-b border-[#d8ddd9] pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'all' as const, label: `전체 (${members.length})` },
            { key: 'pending' as const, label: `승인 대기 (${pendingMembers.length})` },
            { key: 'general' as const, label: `일반회원 (${generalMembers.length})` },
            { key: 'staff' as const, label: `임직원 (${staffMembers.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[14px] font-semibold transition-colors ${
                tab === t.key
                  ? 'bg-[#1b4d35] text-white'
                  : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            aria-label="회원 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="이름·이메일·연락처·분과 검색"
            className={`w-full sm:w-56 ${INPUT_CLS}`}
          />
          <Link
            href="/intranet/admin#staff-accounts"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0]"
          >
            임직원 계정 생성·권한 관리 →
          </Link>
        </div>
      </div>

      {/* 회원 목록 */}
      <section className="rounded-[4px] border border-[#d8ddd9] bg-white p-4 sm:p-6">
        {visibleList.length === 0 ? (
          <p className="py-8 text-center text-[16px] text-[#555e59]">해당 조건의 회원이 없습니다.</p>
        ) : (
          <div className="divide-y divide-[#d8ddd9]">
            {visibleList.map((m) => {
              const isSelf = m.id === currentUserId;
              return (
                <div key={m.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[16px] font-bold text-[#222222]">{m.name}</span>
                      <span className={`rounded-[4px] px-2.5 py-0.5 text-[13px] font-semibold ${MEMBER_GRADE_BADGE[m.member_grade]}`}>
                        {MEMBER_GRADE_LABEL[m.member_grade]}
                      </span>
                      {m.is_staff && (
                        <span className="rounded-[4px] bg-[#1b4d35] px-2.5 py-0.5 text-[13px] font-semibold text-white">
                          임직원 ({m.position})
                        </span>
                      )}
                      {m.email && (
                        <span className="font-mono text-[14px] text-[#555e59]">{m.email}</span>
                      )}
                      {m.phone && (
                        <span className="font-mono text-[14px] text-[#555e59]">· {m.phone}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[14px] text-[#555e59] tabular-nums">
                        가입 {formatDate(m.created_at)}
                      </span>
                      {m.member_grade === 'pending' && (
                        <button
                          type="button"
                          disabled={isPending || !membersTableReady}
                          onClick={() => handleQuickApprove(m.id)}
                          className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
                        >
                          정회원 즉시 승인
                        </button>
                      )}
                    </div>
                  </div>

                  <form
                    action={handleSave}
                    className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap sm:items-center"
                  >
                    <input type="hidden" name="id" value={m.id} />

                    <select
                      name="member_grade"
                      aria-label="회원 등급"
                      defaultValue={m.member_grade}
                      className={`w-full sm:w-auto ${INPUT_CLS}`}
                    >
                      {(Object.keys(MEMBER_GRADE_LABEL) as MemberGrade[]).map((g) => (
                        <option key={g} value={g}>
                          {MEMBER_GRADE_LABEL[g]}
                        </option>
                      ))}
                    </select>

                    <select
                      name="division"
                      aria-label="소속 분과"
                      defaultValue={m.division}
                      className={`w-full sm:w-auto ${INPUT_CLS}`}
                    >
                      <option value="">분과 미지정</option>
                      {MEMBER_DIVISIONS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>

                    <select
                      name="specialty"
                      aria-label="자격분야"
                      defaultValue={m.specialty}
                      className={`w-full sm:w-auto ${INPUT_CLS}`}
                    >
                      <option value="">자격분야 미지정</option>
                      {SPECIALTY_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>

                    <select
                      name="fee_status"
                      aria-label="연회비 상태"
                      defaultValue={m.fee_status}
                      className={`w-full sm:w-auto ${INPUT_CLS}`}
                    >
                      {(Object.keys(FEE_STATUS_LABEL) as FeeStatus[]).map((f) => (
                        <option key={f} value={f}>
                          연회비: {FEE_STATUS_LABEL[f]}
                        </option>
                      ))}
                    </select>

                    <label className="inline-flex min-h-[44px] items-center gap-2 px-2 text-[14px] font-medium text-[#222222]">
                      <input
                        type="checkbox"
                        name="is_staff"
                        defaultChecked={m.is_staff}
                        disabled={isSelf}
                        className="h-4 w-4 accent-[#1b4d35]"
                      />
                      임직원
                    </label>

                    <button
                      type="submit"
                      disabled={isPending || !membersTableReady}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
                    >
                      저장
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
