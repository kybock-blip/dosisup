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
        <section className="no-print mx-auto max-w-[210mm] rounded-3xl border border-sol-border bg-sol-surface p-6">
          <h2 className="text-xs font-bold tracking-wider text-sol-forest uppercase">
            첨부파일 및 외부 링크 ({resolvedAttachments.length})
          </h2>
          <ul className="mt-3 space-y-1.5">
            {resolvedAttachments.map((att, idx) => (
              <li key={`${att.name}-${idx}`} className="flex flex-wrap items-center gap-2 text-xs">
                {att.href ? (
                  <a
                    href={att.href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-sol-forest underline-offset-4 hover:underline"
                  >
                    {att.isExternal ? '[외부 링크] ' : ''}
                    {att.name} ↗
                  </a>
                ) : (
                  <span className="text-sol-muted">{att.name} (링크 생성 실패)</span>
                )}
                {att.size ? (
                  <span className="font-mono text-sol-muted">({formatFileSize(att.size)})</span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      )}

      {lines.some((l) => l.comment) && (
        <section className="no-print mx-auto max-w-[210mm] rounded-3xl border border-sol-border bg-sol-surface p-6">
          <h2 className="text-xs font-bold tracking-wider text-sol-forest uppercase">결재 의견</h2>
          <ul className="mt-3 divide-y divide-sol-border text-sm">
            {lines
              .filter((l) => l.comment)
              .map((l) => (
                <li key={l.id} className="py-2.5 first:pt-0">
                  <span className="font-semibold text-sol-deep">
                    {l.approver?.name} ({l.approver?.position})
                  </span>
                  <span className="ml-2 text-sol-muted">{l.comment}</span>
                </li>
              ))}
          </ul>
        </section>
      )}

      {logs.length > 0 && (
        <section className="no-print mx-auto max-w-[210mm] rounded-3xl border border-sol-border bg-sol-surface p-6">
          <h2 className="text-xs font-bold tracking-wider text-sol-forest uppercase">
            결재 처리 이력 ({logs.length})
          </h2>
          <ul className="mt-3 divide-y divide-sol-border/70 text-xs">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-sol-deep">
                    {log.actor ? `${log.actor.name} (${log.actor.position})` : '임직원'}
                  </span>
                  <span className="rounded-full bg-sol-recess px-2.5 py-0.5 font-semibold text-sol-forest">
                    {LOG_ACTION_LABEL[log.action] ?? log.action}
                  </span>
                  {log.comment && <span className="text-sol-muted">{log.comment}</span>}
                </div>
                <span className="font-mono text-sol-muted tabular-nums">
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
