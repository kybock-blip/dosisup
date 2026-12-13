'use client';

import {
  REG_STATUS_BADGE,
  REG_STATUS_LABEL,
  buildUtf8BomCsv,
  type EventRegistrationRow,
  type EventRow,
  type RegistrationStatus,
} from '@/lib/events-members';
import { formatDate } from '@/lib/types';

function downloadCsv(ev: EventRow, list: EventRegistrationRow[]) {
  const csv = buildUtf8BomCsv(
    ['번호', '성명', '연락처', '이메일', '자격·활동분야', '상태', '비고', '신청일'],
    list.map((r, idx) => [
      idx + 1,
      r.name,
      r.phone,
      r.email,
      r.specialty,
      REG_STATUS_LABEL[r.status],
      r.note,
      formatDate(r.created_at),
    ]),
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.title.replace(/[^\w가-힣-]+/g, '_')}_신청자명단.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function EventApplicantsPanel({
  event,
  registrations,
  isPending,
  onStatusChange,
}: {
  event: EventRow;
  registrations: EventRegistrationRow[];
  isPending: boolean;
  onStatusChange: (reg: EventRegistrationRow, status: RegistrationStatus) => void;
}) {
  return (
    <section className="space-y-4 rounded-[4px] border border-[#1b4d35]/30 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#222222]">
            {event.title} · 신청자 명단 ({registrations.length}명)
          </h2>
        </div>
        <button
          type="button"
          disabled={registrations.length === 0}
          onClick={() => downloadCsv(event, registrations)}
          className="min-h-[44px] rounded-[6px] border border-[#1b4d35] bg-[#f6f7f6] px-4 py-2 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] disabled:opacity-40"
        >
          엑셀 호환 CSV 다운로드 ↓
        </button>
      </div>

      {registrations.length === 0 ? (
        <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
          아직 신청자가 없습니다.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9]">
          <table className="w-full min-w-[720px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
            <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
              <tr>
                <th className="px-3.5 py-3 font-semibold">성명</th>
                <th className="px-3.5 py-3 font-semibold">연락처</th>
                <th className="px-3.5 py-3 font-semibold">이메일</th>
                <th className="px-3.5 py-3 font-semibold">자격분야</th>
                <th className="px-3.5 py-3 font-semibold">메모</th>
                <th className="px-3.5 py-3 font-semibold">신청일</th>
                <th className="px-3.5 py-3 font-semibold">상태</th>
                <th className="px-3.5 py-3 font-semibold">처리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d8ddd9]">
              {registrations.map((r) => (
                <tr key={r.id} className="hover:bg-[#f6f7f6]">
                  <td className="px-3.5 py-3 font-semibold text-[#222222]">{r.name}</td>
                  <td className="px-3.5 py-3 font-mono text-[#555e59] tabular-nums">{r.phone}</td>
                  <td className="px-3.5 py-3 font-mono text-[#555e59]">{r.email}</td>
                  <td className="px-3.5 py-3 text-[#222222]">{r.specialty || '-'}</td>
                  <td className="max-w-[200px] truncate px-3.5 py-3 text-[#555e59]" title={r.note}>
                    {r.note || '-'}
                  </td>
                  <td className="px-3.5 py-3 font-mono text-[#555e59] tabular-nums">
                    {formatDate(r.created_at)}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3">
                    <span className={`inline-block rounded-[4px] px-2.5 py-0.5 text-[13px] font-semibold ${REG_STATUS_BADGE[r.status]}`}>
                      {REG_STATUS_LABEL[r.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3">
                    <div className="flex gap-1.5">
                      {(['applied', 'confirmed', 'cancelled'] as RegistrationStatus[]).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={isPending || r.status === st}
                          onClick={() => onStatusChange(r, st)}
                          className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 py-1 text-[13px] font-medium text-[#222222] transition-colors hover:border-[#1b4d35] disabled:opacity-35"
                        >
                          {REG_STATUS_LABEL[st]}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
