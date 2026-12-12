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
    <section className="space-y-4 rounded-3xl border border-sol-mint bg-sol-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            APPLICANTS
          </p>
          <h2 className="mt-1 text-lg font-bold text-sol-deep">
            {event.title} · 신청자 명단 ({registrations.length}명)
          </h2>
        </div>
        <button
          type="button"
          disabled={registrations.length === 0}
          onClick={() => downloadCsv(event, registrations)}
          className="rounded-full border border-sol-forest bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-mint/40 disabled:opacity-40"
        >
          엑셀 호환 CSV 다운로드 ↓
        </button>
      </div>

      {registrations.length === 0 ? (
        <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
          아직 신청자가 없습니다.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sol-border">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead className="border-b border-sol-border bg-sol-recess/80 text-sol-muted">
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
            <tbody className="divide-y divide-sol-border/70">
              {registrations.map((r) => (
                <tr key={r.id} className="hover:bg-sol-bg/60">
                  <td className="px-3.5 py-3 font-semibold text-sol-deep">{r.name}</td>
                  <td className="px-3.5 py-3 font-mono text-sol-muted">{r.phone}</td>
                  <td className="px-3.5 py-3 font-mono text-sol-muted">{r.email}</td>
                  <td className="px-3.5 py-3 text-sol-deep">{r.specialty || '-'}</td>
                  <td className="max-w-[200px] truncate px-3.5 py-3 text-sol-muted" title={r.note}>
                    {r.note || '-'}
                  </td>
                  <td className="px-3.5 py-3 font-mono text-sol-muted tabular-nums">
                    {formatDate(r.created_at)}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${REG_STATUS_BADGE[r.status]}`}>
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
                          className="rounded-full border border-sol-border bg-sol-bg px-2.5 py-0.5 text-[11px] font-medium text-sol-deep hover:border-sol-forest disabled:opacity-35"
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
