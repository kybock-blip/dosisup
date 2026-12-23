'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import type { GovernanceResult } from '@/app/intranet/admin/governance/actions';
import {
  DRIVE_ARCHIVE_LINKS,
  type MeetingMinuteRow,
  type MemberRegistryRow,
  type OrgBylawRow,
  type OrgOfficerRow,
} from '@/lib/npo-erp';
import { GovernanceMembersTab } from './intranet/governance/GovernanceMembersTab';
import { GovernanceOfficersTab } from './intranet/governance/GovernanceOfficersTab';
import { GovernanceBylawsTab, GovernanceMeetingsTab } from './intranet/governance/GovernanceDocsTabs';

type TabKey = 'members' | 'officers' | 'meetings' | 'bylaws';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'members', label: '회원명부 (100인+)' },
  { key: 'officers', label: '임원 대장' },
  { key: 'meetings', label: '총회·이사회 회의록' },
  { key: 'bylaws', label: '정관·규정 이력' },
];

export default function AdminGovernanceManager({
  members,
  officers,
  meetings,
  bylaws,
  onlineApprovedCount,
}: {
  members: MemberRegistryRow[];
  officers: OrgOfficerRow[];
  meetings: MeetingMinuteRow[];
  bylaws: OrgBylawRow[];
  onlineApprovedCount: number;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('members');
  const [feedback, setFeedback] = useState<GovernanceResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const activeMemberCount = members.filter((m) => m.status === 'active').length;
  const activeOfficerCount = officers.filter((o) => o.status === 'active').length;
  const currentBylawCount = bylaws.filter((b) => b.is_current).length;
  const progressPct = Math.min(100, Math.round((activeMemberCount / 100) * 100));

  function runAction(fn: () => Promise<GovernanceResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.ok) {
        onSuccess?.();
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* KPI 요약 4종 */}
      <section className="no-print grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[4px] border border-[#1b4d35]/30 bg-white p-5">
          <p className="text-[14px] font-semibold text-[#1b4d35]">상시 활동 회원 (100인 기준)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1b4d35] tabular-nums">
            {activeMemberCount} / 100명
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-[4px] bg-[#ecefed]">
            <div className="h-full bg-[#1b4d35]" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">현직 임원</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {activeOfficerCount}명
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">회의록 기록</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {meetings.length}건
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">현행 정관·규정</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {currentBylawCount}건
          </p>
        </div>
      </section>

      {/* 탭 바 + Drive 아카이브 바로가기 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ddd9] pb-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="법인 행정관리 탭">
          {TABS.map((t) => {
            const active = activeTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(t.key);
                  setFeedback(null);
                }}
                className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[15px] transition-colors ${
                  active
                    ? 'bg-[#1b4d35] font-semibold text-white'
                    : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <a
          href={DRIVE_ARCHIVE_LINKS.governance}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:bg-[#f6f7f6]"
        >
          Drive 법인행정 폴더 ↗
        </a>
      </div>

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`no-print rounded-[4px] border px-4 py-3 text-[15px] ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#143b28]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {activeTab === 'members' && (
        <GovernanceMembersTab
          members={members}
          onlineApprovedCount={onlineApprovedCount}
          isPending={isPending}
          runAction={runAction}
        />
      )}
      {activeTab === 'officers' && (
        <GovernanceOfficersTab
          officers={officers}
          isPending={isPending}
          runAction={runAction}
        />
      )}
      {activeTab === 'meetings' && (
        <GovernanceMeetingsTab
          meetings={meetings}
          isPending={isPending}
          runAction={runAction}
        />
      )}
      {activeTab === 'bylaws' && (
        <GovernanceBylawsTab
          bylaws={bylaws}
          isPending={isPending}
          runAction={runAction}
        />
      )}
    </div>
  );
}
