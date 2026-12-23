'use client';

import { useState } from 'react';
import {
  deleteOfficerAction,
  upsertOfficerAction,
  type GovernanceResult,
} from '@/app/intranet/admin/governance/actions';
import { downloadUtf8Csv, type OrgOfficerRow } from '@/lib/npo-erp';

const INPUT_CLS =
  'min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none';

function isExpiringSoon(termEnd: string | null, status: string): boolean {
  if (status !== 'active' || !termEnd) return false;
  const endMs = new Date(`${termEnd}T00:00:00`).getTime();
  const diffDays = (endMs - Date.now()) / (1000 * 60 * 60 * 24);
  return diffDays >= -30 && diffDays <= 60;
}

export function GovernanceOfficersTab({
  officers,
  isPending,
  runAction,
}: {
  officers: OrgOfficerRow[];
  isPending: boolean;
  runAction: (fn: () => Promise<GovernanceResult>, onSuccess?: () => void) => void;
}) {
  const [formKey, setFormKey] = useState(0);

  function handleCsvDownload() {
    downloadUtf8Csv(
      `한국도시숲진흥협회_임원명부_${new Date().toISOString().slice(0, 10)}.csv`,
      ['순번', '직위', '성명', '연락처', '이메일', '임기시작', '임기만료', '선임회의', '상태', '증빙링크', '비고'],
      officers.map((o, i) => [
        i + 1,
        o.role_title,
        o.name,
        o.phone,
        o.email,
        o.term_start,
        o.term_end,
        o.appointed_meeting,
        o.status === 'active' ? '현직' : '퇴임',
        o.drive_url,
        o.note,
      ])
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[14px] text-[#555e59]">
          임기 만료 60일 이내(또는 경과) 현직 임원은 <strong className="text-[#7a4f0b]">만료 임박</strong>으로 표시됩니다.
        </p>
        <button
          type="button"
          disabled={officers.length === 0}
          onClick={handleCsvDownload}
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0] disabled:opacity-40"
        >
          임원 대장 CSV ↓
        </button>
      </div>

      <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5 sm:p-6">
        <h2 className="text-[18px] font-bold text-[#222222]">임원 등록</h2>
        <form
          key={formKey}
          action={(fd) =>
            runAction(
              () => upsertOfficerAction(fd),
              () => setFormKey((k) => k + 1)
            )
          }
          className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="of-role" className="block text-[14px] font-semibold text-[#222222]">직위 *</label>
            <input id="of-role" name="role_title" required placeholder="회장 / 이사장 / 이사 / 감사" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-name" className="block text-[14px] font-semibold text-[#222222]">성명 *</label>
            <input id="of-name" name="name" required placeholder="홍길동" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-phone" className="block text-[14px] font-semibold text-[#222222]">연락처</label>
            <input id="of-phone" name="phone" placeholder="010-0000-0000" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-email" className="block text-[14px] font-semibold text-[#222222]">이메일</label>
            <input id="of-email" name="email" type="email" placeholder="officer@example.com" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-start" className="block text-[14px] font-semibold text-[#222222]">임기 시작일</label>
            <input id="of-start" name="term_start" type="date" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-end" className="block text-[14px] font-semibold text-[#222222]">임기 만료일</label>
            <input id="of-end" name="term_end" type="date" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-meet" className="block text-[14px] font-semibold text-[#222222]">선임 회의</label>
            <input id="of-meet" name="appointed_meeting" placeholder="예: 창립총회" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-order" className="block text-[14px] font-semibold text-[#222222]">정렬순서</label>
            <input id="of-order" name="sort_order" type="number" min={0} defaultValue={10} className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="of-drive" className="block text-[14px] font-semibold text-[#222222]">Drive 증빙 링크 (취임승낙서 등)</label>
            <input id="of-drive" name="drive_url" type="url" placeholder="https://drive.google.com/..." className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div>
            <label htmlFor="of-status" className="block text-[14px] font-semibold text-[#222222]">재임 상태</label>
            <select id="of-status" name="status" defaultValue="active" className={`mt-1 ${INPUT_CLS}`}>
              <option value="active">현직</option>
              <option value="retired">퇴임</option>
            </select>
          </div>
          <div>
            <label htmlFor="of-note" className="block text-[14px] font-semibold text-[#222222]">비고</label>
            <input id="of-note" name="note" placeholder="상임/비상임 등" className={`mt-1 ${INPUT_CLS}`} />
          </div>
          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-6 text-[14px] font-semibold text-white hover:bg-[#143b28] disabled:opacity-50"
            >
              임원 등록
            </button>
          </div>
        </form>
      </section>

      {officers.length === 0 ? (
        <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
          등록된 임원이 없습니다.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9] bg-white">
          <table className="w-full min-w-[780px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
            <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
              <tr>
                <th className="px-3.5 py-3 font-semibold">직위</th>
                <th className="px-3.5 py-3 font-semibold">성명 / 연락처</th>
                <th className="px-3.5 py-3 font-semibold">임기</th>
                <th className="px-3.5 py-3 font-semibold">선임 회의</th>
                <th className="px-3.5 py-3 font-semibold">상태 / 증빙</th>
                <th className="px-3.5 py-3 font-semibold">처리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d8ddd9]">
              {officers.map((o) => {
                const expiring = isExpiringSoon(o.term_end, o.status);
                return (
                  <tr key={o.id} className="hover:bg-[#f6f7f6]">
                    <td className="px-3.5 py-3 font-bold text-[#1b4d35]">{o.role_title}</td>
                    <td className="px-3.5 py-3">
                      <div className="font-bold text-[#222222]">{o.name}</div>
                      <div className="font-mono text-[#555e59] tabular-nums">{o.phone || o.email || '-'}</div>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 font-mono text-[#222222] tabular-nums">
                      {o.term_start || '-'} ~ {o.term_end || '-'}
                      {expiring && (
                        <span className="ml-2 inline-block rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] px-2 py-0.5 font-sans text-[12px] font-semibold text-[#7a4f0b]">
                          만료 임박
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-3 text-[#555e59]">{o.appointed_meeting || '-'}</td>
                    <td className="px-3.5 py-3">
                      <span
                        className={`inline-block rounded-[4px] border px-2 py-0.5 text-[13px] font-semibold ${
                          o.status === 'active'
                            ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                            : 'border-[#d8ddd9] bg-[#f6f7f6] text-[#555e59]'
                        }`}
                      >
                        {o.status === 'active' ? '현직' : '퇴임'}
                      </span>
                      {o.drive_url && (
                        <a
                          href={o.drive_url}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-2 inline-flex min-h-[44px] items-center font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
                        >
                          증빙 ↗
                        </a>
                      )}
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex flex-wrap gap-2">
                        <form action={(fd) => runAction(() => upsertOfficerAction(fd))}>
                          <input type="hidden" name="id" value={o.id} />
                          <input type="hidden" name="role_title" value={o.role_title} />
                          <input type="hidden" name="name" value={o.name} />
                          <input type="hidden" name="phone" value={o.phone} />
                          <input type="hidden" name="email" value={o.email} />
                          <input type="hidden" name="term_start" value={o.term_start ?? ''} />
                          <input type="hidden" name="term_end" value={o.term_end ?? ''} />
                          <input type="hidden" name="appointed_meeting" value={o.appointed_meeting} />
                          <input type="hidden" name="drive_url" value={o.drive_url} />
                          <input type="hidden" name="note" value={o.note} />
                          <input type="hidden" name="sort_order" value={o.sort_order} />
                          <input
                            type="hidden"
                            name="status"
                            value={o.status === 'active' ? 'retired' : 'active'}
                          />
                          <button
                            type="submit"
                            disabled={isPending}
                            className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[13px] font-semibold text-[#222222] hover:border-[#1b4d35] disabled:opacity-50"
                          >
                            {o.status === 'active' ? '퇴임 전환' : '복귀'}
                          </button>
                        </form>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => {
                            if (!window.confirm(`"${o.role_title} ${o.name}" 임원 기록을 삭제하시겠습니까?`)) return;
                            runAction(() => deleteOfficerAction(o.id));
                          }}
                          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-white px-3 text-[13px] font-semibold text-[#9e2a2b] hover:bg-[#fbeaea] disabled:opacity-50"
                        >
                          삭제
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
