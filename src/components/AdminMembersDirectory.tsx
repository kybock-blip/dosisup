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
  'rounded-xl border border-sol-border bg-sol-bg px-2.5 py-1.5 text-xs text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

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
          className="rounded-2xl border border-sol-amber/30 bg-sol-sun-soft p-4 text-xs leading-relaxed text-sol-amber"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/003_events_members.sql</code>을 실행하면 일반회원 등급·분과·임직원 분리 관리가 활성화됩니다.
        </div>
      )}

      {/* 5대 분과별 현황 */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {divisionCounts.map((d) => (
          <div key={d.name} className="rounded-2xl border border-sol-border bg-sol-surface p-4">
            <p className="text-[11px] font-semibold text-sol-muted">{d.name}</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-sol-forest tabular-nums">
              {d.count}
              <span className="ml-1 font-sans text-xs font-normal text-sol-muted">명</span>
            </p>
          </div>
        ))}
      </section>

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

      {/* 필터 탭 & 검색 */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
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
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                tab === t.key
                  ? 'bg-sol-forest text-sol-surface'
                  : 'border border-sol-border bg-sol-surface text-sol-muted hover:border-sol-forest'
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
            className={`w-full sm:w-56 bg-sol-surface ${INPUT_CLS}`}
          />
          <Link
            href="/intranet/admin#staff-accounts"
            className="rounded-full border border-sol-border bg-sol-surface px-3.5 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:border-sol-forest hover:bg-sol-recess"
          >
            임직원 계정 생성·권한 관리 →
          </Link>
        </div>
      </div>

      {/* 회원 목록 */}
      <section className="space-y-3 rounded-3xl border border-sol-border bg-sol-surface p-6">
        {visibleList.length === 0 ? (
          <p className="py-6 text-center text-sm text-sol-muted">해당 조건의 회원이 없습니다.</p>
        ) : (
          <div className="divide-y divide-sol-border">
            {visibleList.map((m) => {
              const isSelf = m.id === currentUserId;
              return (
                <div key={m.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-sol-deep">{m.name}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${MEMBER_GRADE_BADGE[m.member_grade]}`}>
                        {MEMBER_GRADE_LABEL[m.member_grade]}
                      </span>
                      {m.is_staff && (
                        <span className="rounded-full bg-sol-forest px-2.5 py-0.5 text-[11px] font-semibold text-sol-surface">
                          임직원 ({m.position})
                        </span>
                      )}
                      {m.email && (
                        <span className="font-mono text-xs text-sol-muted">{m.email}</span>
                      )}
                      {m.phone && (
                        <span className="font-mono text-xs text-sol-muted">· {m.phone}</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-sol-muted tabular-nums">
                        가입 {formatDate(m.created_at)}
                      </span>
                      {m.member_grade === 'pending' && (
                        <button
                          type="button"
                          disabled={isPending || !membersTableReady}
                          onClick={() => handleQuickApprove(m.id)}
                          className="rounded-full bg-sol-sun px-3.5 py-1 text-xs font-bold text-sol-deep hover:bg-[#ffe14a] disabled:opacity-50"
                        >
                          정회원 즉시 승인
                        </button>
                      )}
                    </div>
                  </div>

                  <form
                    action={handleSave}
                    className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center"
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

                    <label className="inline-flex items-center gap-1.5 px-2 text-xs font-medium text-sol-deep">
                      <input
                        type="checkbox"
                        name="is_staff"
                        defaultChecked={m.is_staff}
                        disabled={isSelf}
                        className="h-3.5 w-3.5 accent-sol-forest"
                      />
                      임직원
                    </label>

                    <button
                      type="submit"
                      disabled={isPending || !membersTableReady}
                      className="rounded-full bg-sol-forest px-4 py-1.5 text-xs font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50"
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
