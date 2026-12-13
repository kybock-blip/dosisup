import { formatFileSize } from '@/lib/boards';
import {
  LOG_ACTION_LABEL,
  formatDate,
  type ApprovalLine,
  type ApprovalLog,
  type DocAttachment,
} from '@/lib/types';

export interface ResolvedDocAttachment extends DocAttachment {
  href: string | null;
  isExternal: boolean;
}

export function DocAuxPanels({
  resolvedAttachments,
  lines,
  logs,
}: {
  resolvedAttachments: ResolvedDocAttachment[];
  lines: ApprovalLine[];
  logs: ApprovalLog[];
}) {
  return (
    <>
      {resolvedAttachments.length > 0 && (
        <section className="no-print mx-auto max-w-[210mm] rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6">
          <h2 className="border-b border-[#d8ddd9] pb-2 text-[16px] font-bold text-[#222222]">
            첨부파일 및 외부 링크 ({resolvedAttachments.length})
          </h2>
          <ul className="mt-3 space-y-2">
            {resolvedAttachments.map((att, idx) => (
              <li key={`${att.name}-${idx}`} className="flex flex-wrap items-center gap-2 text-[14px]">
                {att.href ? (
                  <a
                    href={att.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center font-semibold text-[#1b4d35] underline-offset-4 hover:underline"
                  >
                    {att.isExternal ? '[외부 링크] ' : ''}
                    {att.name} ↗
                  </a>
                ) : (
                  <span className="text-[#555e59]">{att.name} (링크 생성 실패)</span>
                )}
                {att.size ? (
                  <span className="font-mono text-[#555e59]">({formatFileSize(att.size)})</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {lines.some((l) => l.comment) && (
        <section className="no-print mx-auto max-w-[210mm] rounded-[4px] border border-[#d8ddd9] bg-white p-6">
          <h2 className="border-b border-[#d8ddd9] pb-2 text-[16px] font-bold text-[#222222]">
            결재 의견
          </h2>
          <ul className="mt-3 divide-y divide-[#d8ddd9] text-[15px]">
            {lines
              .filter((l) => l.comment)
              .map((l) => (
                <li key={l.id} className="py-3 first:pt-0">
                  <span className="font-semibold text-[#222222]">
                    {l.approver?.name} ({l.approver?.position})
                  </span>
                  <span className="ml-2 text-[#555e59]">{l.comment}</span>
                </li>
              ))}
          </ul>
        </section>
      )}

      {logs.length > 0 && (
        <section className="no-print mx-auto max-w-[210mm] rounded-[4px] border border-[#d8ddd9] bg-white p-6">
          <h2 className="border-b border-[#d8ddd9] pb-2 text-[16px] font-bold text-[#222222]">
            결재 처리 이력 ({logs.length})
          </h2>
          <ul className="mt-3 divide-y divide-[#d8ddd9] text-[14px]">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-baseline justify-between gap-2 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#222222]">
                    {log.actor ? `${log.actor.name} (${log.actor.position})` : '임직원'}
                  </span>
                  <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2.5 py-0.5 font-semibold text-[#1b4d35]">
                    {LOG_ACTION_LABEL[log.action] ?? log.action}
                  </span>
                  {log.comment && <span className="text-[#555e59]">{log.comment}</span>}
                </div>
                <span className="font-mono text-[#555e59] tabular-nums">
                  {formatDate(log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
