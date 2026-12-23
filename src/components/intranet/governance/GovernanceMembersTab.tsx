'use client';

import { useMemo, useState } from 'react';
import {
  deleteRegistryMemberAction,
  syncOnlineMembersToRegistryAction,
  upsertRegistryMemberAction,
  type GovernanceResult,
} from '@/app/intranet/admin/governance/actions';
import {
  FEE_STATUS_LABEL,
  MEMBER_DIVISIONS,
  MEMBER_GRADE_LABEL,
  SPECIALTY_OPTIONS,
  type FeeStatus,
} from '@/lib/events-members';
import {
  downloadUtf8Csv,
  REGISTRY_GRADE_OPTIONS,
  type MemberRegistryRow,
  type RegistryGrade,
  type RegistryStatus,
} from '@/lib/npo-erp';

const INPUT_CLS =
  'min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

export function GovernanceMembersTab({
  members,
  onlineApprovedCount,
  isPending,
  runAction,
}: {
  members: MemberRegistryRow[];
  onlineApprovedCount: number;
  isPending: boolean;
  runAction: (fn: () => Promise<GovernanceResult>, onSuccess?: () => void) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<'active' | 'withdrawn' | 'all'>('active');
  const [keyword, setKeyword] = useState('');
  const [formKey, setFormKey] = useState(0);

  const activeMembers = useMemo(() => members.filter((m) => m.status === 'active'), [members]);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return members.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q) ||
        m.division.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
      );
    });
  }, [members, statusFilter, keyword]);

  function handleCsvDownload() {
    downloadUtf8Csv(
      `한국도시숲진흥협회_회원명부_${new Date().toISOString().slice(0, 10)}.csv`,
      ['연번', '성명', '회원구분', '소속분과', '자격분야', '거주지역', '연락처', '이메일', '가입일', '상태', '회비상태', '구분', '비고'],
      filtered.map((m, i) => [
        i + 1,
        m.name,
        MEMBER_GRADE_LABEL[m.member_grade],
        m.division,
        m.specialty,
        m.region,
        m.phone,
        m.email,
        m.joined_at,
        m.status === 'active' ? '활동' : '탈퇴',
        FEE_STATUS_LABEL[m.fee_status],
        m.profile_id ? '온라인연동' : '오프라인등록',
        m.note,
      ])
    );
  }

  return (
    <div className="space-y-6">
      {/* 상단 도구 바 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => runAction(() => syncOnlineMembersToRegistryAction())}
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
          >
            온라인 승인 회원 일괄 동기화 ({onlineApprovedCount}명)
          </button>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleCsvDownload}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] disabled:opacity-40"
          >
            회원명부 CSV ↓
          </button>
          <button
            type="button"
            disabled={activeMembers.length === 0}
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-4 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6] disabled:opacity-40"
          >
            회원명부 A4 인쇄
          </button>
        </div>

        <p className="text-[14px] text-[#555e59]">
          관청 제출 기준 상시 구성원 <strong className="font-mono text-[#1b4d35] tabular-nums">{activeMembers.length}</strong>명 / 목표 100명
        </p>
      </div>

      {/* 오프라인 회원 신규 등록 */}
      <section className="no-print rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#222222]">오프라인(수기) 회원 등록</h2>
        <p className="mt-1 text-[14px] text-[#555e59]">
          종이 신청서나 카카오톡 등으로 가입한 회원을 통합 회원명부에 추가합니다.
        </p>

        <form
          key={formKey}
          action={(fd) =>
            runAction(
              () => upsertRegistryMemberAction(fd),
              () => setFormKey((k) => k + 1)
            )
          }
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label htmlFor="mr-name" className="block text-[14px] font-semibold text-[#222222]">성명 *</label>
            <input id="mr-name" name="name" required placeholder="홍길동" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mr-grade" className="block text-[14px] font-semibold text-[#222222]">회원구분</label>
            <select id="mr-grade" name="member_grade" defaultValue="regular" className={`mt-1 ${INPUT_CLS}`}>
              {REGISTRY_GRADE_OPTIONS.map((g) => (
                <option key={g} value={g}>{MEMBER_GRADE_LABEL[g]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mr-div" className="block text-[14px] font-semibold text-[#222222]">소속 분과</label>
            <select id="mr-div" name="division" defaultValue="" className={`mt-1 ${INPUT_CLS}`}>
              <option value="">미배정</option>
              {MEMBER_DIVISIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mr-spec" className="block text-[14px] font-semibold text-[#222222]">자격분야</label>
            <select id="mr-spec" name="specialty" defaultValue="" className={`mt-1 ${INPUT_CLS}`}>
              <option value="">선택 안 함</option>
              {SPECIALTY_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mr-phone" className="block text-[14px] font-semibold text-[#222222]">연락처</label>
            <input id="mr-phone" name="phone" placeholder="010-0000-0000" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mr-email" className="block text-[14px] font-semibold text-[#222222]">이메일</label>
            <input id="mr-email" name="email" type="email" placeholder="name@example.com" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mr-region" className="block text-[14px] font-semibold text-[#222222]">거주지역(시·군·구)</label>
            <input id="mr-region" name="region" placeholder="경기 수원시" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="mr-joined" className="block text-[14px] font-semibold text-[#222222]">가입일</label>
            <input
              id="mr-joined"
              name="joined_at"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className={`mt-1 ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="mr-fee" className="block text-[14px] font-semibold text-[#222222]">회비상태</label>
            <select id="mr-fee" name="fee_status" defaultValue="unpaid" className={`mt-1 ${INPUT_CLS}`}>
              {(['paid', 'unpaid', 'exempt'] as FeeStatus[]).map((f) => (
                <option key={f} value={f}>{FEE_STATUS_LABEL[f]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="mr-note" className="block text-[14px] font-semibold text-[#222222]">비고</label>
            <input id="mr-note" name="note" placeholder="가입 경로 등" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="flex justify-end sm:col-span-2 lg:col-span-5">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-6 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
            >
              회원명부 등록
            </button>
          </div>
        </form>
      </section>

      {/* 필터·검색 및 명부 표 */}
      <section className="no-print space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['active', '활동 회원'],
                ['withdrawn', '탈퇴 회원'],
                ['all', '전체'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[14px] font-semibold transition-colors ${
                  statusFilter === key
                    ? 'bg-[#1b4d35] text-white'
                    : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="성명·연락처·지역·분과 검색"
            aria-label="회원명부 검색"
            className="min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none sm:w-72"
          />
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
            표시할 회원이 없습니다. 상단 &ldquo;온라인 승인 회원 일괄 동기화&rdquo;를 실행하거나 오프라인 회원을 등록해 주세요.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9] bg-white">
            <table className="w-full min-w-[820px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
              <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
                <tr>
                  <th className="px-3 py-3 font-semibold">성명</th>
                  <th className="px-3 py-3 font-semibold">연락처 / 지역</th>
                  <th className="px-3 py-3 font-semibold">구분·분과</th>
                  <th className="px-3 py-3 font-semibold">회비·상태</th>
                  <th className="px-3 py-3 font-semibold">가입일</th>
                  <th className="px-3 py-3 font-semibold">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d8ddd9]">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#f6f7f6]">
                    <td className="px-3 py-3 align-top">
                      <div className="font-bold text-[#222222]">{m.name}</div>
                      <span
                        className={`mt-1 inline-block rounded-[4px] border px-2 py-0.5 text-[12px] font-semibold ${
                          m.profile_id
                            ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                            : 'border-[#d8ddd9] bg-[#f6f7f6] text-[#555e59]'
                        }`}
                      >
                        {m.profile_id ? '온라인' : '오프라인'}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <div className="font-mono text-[#222222] tabular-nums">{m.phone || '-'}</div>
                      <div className="mt-0.5 text-[#555e59]">{m.region || '지역 미입력'}</div>
                    </td>
                    <td className="px-3 py-3 align-top">
                      <select
                        form={`mr-row-${m.id}`}
                        name="member_grade"
                        aria-label={`${m.name} 회원구분`}
                        defaultValue={m.member_grade}
                        className="min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-2 text-[14px] text-[#222222]"
                      >
                        {REGISTRY_GRADE_OPTIONS.map((g: RegistryGrade) => (
                          <option key={g} value={g}>{MEMBER_GRADE_LABEL[g]}</option>
                        ))}
                      </select>
                      <input
                        form={`mr-row-${m.id}`}
                        name="division"
                        aria-label={`${m.name} 소속 분과`}
                        defaultValue={m.division}
                        placeholder="분과"
                        className="mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-2 text-[14px] text-[#222222]"
                      />
                    </td>
                    <td className="px-3 py-3 align-top">
                      <select
                        form={`mr-row-${m.id}`}
                        name="fee_status"
                        aria-label={`${m.name} 회비상태`}
                        defaultValue={m.fee_status}
                        className="min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-2 text-[14px] text-[#222222]"
                      >
                        {(['paid', 'unpaid', 'exempt'] as FeeStatus[]).map((f) => (
                          <option key={f} value={f}>{FEE_STATUS_LABEL[f]}</option>
                        ))}
                      </select>
                      <select
                        form={`mr-row-${m.id}`}
                        name="status"
                        aria-label={`${m.name} 활동상태`}
                        defaultValue={m.status}
                        className="mt-1.5 min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-2 text-[14px] text-[#222222]"
                      >
                        {(['active', 'withdrawn'] as RegistryStatus[]).map((st) => (
                          <option key={st} value={st}>{st === 'active' ? '활동' : '탈퇴'}</option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 align-top font-mono text-[#555e59] tabular-nums">
                      {m.joined_at}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <form
                        id={`mr-row-${m.id}`}
                        action={(fd) => runAction(() => upsertRegistryMemberAction(fd))}
                        className="flex flex-col gap-1.5"
                      >
                        <input type="hidden" name="id" value={m.id} />
                        <input type="hidden" name="name" value={m.name} />
                        <input type="hidden" name="specialty" value={m.specialty} />
                        <input type="hidden" name="phone" value={m.phone} />
                        <input type="hidden" name="email" value={m.email} />
                        <input type="hidden" name="region" value={m.region} />
                        <input type="hidden" name="joined_at" value={m.joined_at} />
                        <input type="hidden" name="left_at" value={m.left_at ?? ''} />
                        <input type="hidden" name="note" value={m.note} />
                        <button
                          type="submit"
                          disabled={isPending}
                          className="min-h-[44px] rounded-[6px] bg-[#1b4d35] px-3 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
                        >
                          저장
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => {
                            if (!window.confirm(`"${m.name}" 회원을 명부에서 삭제하시겠습니까?`)) return;
                            runAction(() => deleteRegistryMemberAction(m.id));
                          }}
                          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[14px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                        >
                          삭제
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 관청 제출용 A4 인쇄 전용 회원명부 */}
      <section className="hidden print:block print:text-[#111111]">
        <h1 className="text-center text-[20px] font-bold">사단법인 한국도시숲진흥협회 회원명부</h1>
        <p className="mt-2 text-right text-[12px]">
          기준일: {new Date().toISOString().slice(0, 10)} / 상시 활동 회원 총 {activeMembers.length}명
        </p>
        <table className="mt-3 w-full border-collapse border border-[#222222] text-[12px]">
          <thead>
            <tr className="bg-[#f2f2f2]">
              <th className="border border-[#222222] px-2 py-1.5">연번</th>
              <th className="border border-[#222222] px-2 py-1.5">성명</th>
              <th className="border border-[#222222] px-2 py-1.5">회원구분</th>
              <th className="border border-[#222222] px-2 py-1.5">거주지역</th>
              <th className="border border-[#222222] px-2 py-1.5">연락처</th>
              <th className="border border-[#222222] px-2 py-1.5">가입일</th>
              <th className="border border-[#222222] px-2 py-1.5">소속분과</th>
            </tr>
          </thead>
          <tbody>
            {activeMembers.map((m, idx) => (
              <tr key={m.id}>
                <td className="border border-[#222222] px-2 py-1 text-center">{idx + 1}</td>
                <td className="border border-[#222222] px-2 py-1 text-center">{m.name}</td>
                <td className="border border-[#222222] px-2 py-1 text-center">
                  {MEMBER_GRADE_LABEL[m.member_grade]}
                </td>
                <td className="border border-[#222222] px-2 py-1">{m.region || '-'}</td>
                <td className="border border-[#222222] px-2 py-1 text-center">{m.phone || '-'}</td>
                <td className="border border-[#222222] px-2 py-1 text-center">{m.joined_at}</td>
                <td className="border border-[#222222] px-2 py-1">{m.division || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
