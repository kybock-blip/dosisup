import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import ApprovalActions from '@/components/ApprovalActions';
import {
  DOC_TYPE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  formatDate,
  formatKRW,
  type ApprovalLine,
  type DocumentRow,
  type ExpenseItem,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data } = await supabase
    .from('documents')
    .select(
      '*, author:profiles!documents_author_id_fkey(name, position), approval_lines(id, step_order, approver_id, status, comment, acted_at, approver:profiles!approval_lines_approver_id_fkey(name, position))'
    )
    .eq('id', id)
    .single();

  if (!data) notFound();

  const doc = data as unknown as DocumentRow;
  const lines = [...(doc.approval_lines ?? [])].sort((a, b) => a.step_order - b.step_order);
  const currentWaiting = doc.status === 'pending' ? lines.find((l) => l.status === 'waiting') : null;
  const canAct = Boolean(currentWaiting && currentWaiting.approver_id === user!.id);

  let downloadUrl: string | null = null;
  if (doc.attachment_path) {
    const { data: signed } = await supabase.storage
      .from('attachments')
      .createSignedUrl(doc.attachment_path, 3600);
    downloadUrl = signed?.signedUrl ?? null;
  }

  const p = doc.payload ?? {};

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between">
        <Link
          href="/intranet"
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-muted transition-colors hover:border-sol-forest hover:text-sol-forest"
        >
          ← 결재함으로
        </Link>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_BADGE[doc.status]}`}>
          {STATUS_LABEL[doc.status]}
        </span>
      </div>

      <ApprovalActions docId={doc.id} canAct={canAct} />

      {/* 공문서 A4 인쇄 영역 */}
      <article className="print-sheet rounded-3xl border border-sol-border bg-sol-surface p-8 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-sol-deep pb-6">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-semibold text-sol-forest">
              사단법인 한국도시숲진흥협회 · OFFICIAL DOCUMENT
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-sol-deep">
              {DOC_TYPE_LABEL[doc.type]}
            </h1>
            <p className="mt-2 font-mono text-xs text-sol-muted tabular-nums">
              문서번호: {doc.doc_no}
            </p>
          </div>

          {/* 한국형 결재란 */}
          <table className="border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="border border-sol-deep/40 bg-sol-recess px-3 py-1.5 font-semibold text-sol-deep">
                  기안
                </th>
                {lines.map((l: ApprovalLine) => (
                  <th
                    key={l.id}
                    className="border border-sol-deep/40 bg-sol-recess px-3 py-1.5 font-semibold text-sol-deep"
                  >
                    {l.approver?.position ?? `결재 ${l.step_order}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="h-18 w-22 border border-sol-deep/40 bg-sol-surface px-2">
                  <div className="font-semibold text-sol-deep">{doc.author?.name}</div>
                  <div className="mt-1 font-mono text-[10px] text-sol-muted tabular-nums">
                    {formatDate(doc.created_at)}
                  </div>
                </td>
                {lines.map((l: ApprovalLine) => (
                  <td key={l.id} className="h-18 w-22 border border-sol-deep/40 bg-sol-surface px-2">
                    <div className="font-semibold text-sol-deep">{l.approver?.name}</div>
                    {l.status === 'approved' && (
                      <div className="mt-1 inline-block rounded-full border border-sol-forest bg-sol-mint/35 px-2 text-[10px] font-bold text-sol-deep">
                        승인
                      </div>
                    )}
                    {l.status === 'rejected' && (
                      <div className="mt-1 inline-block rounded-full border border-sol-crimson bg-sol-crimson-soft px-2 text-[10px] font-bold text-sol-crimson">
                        반려
                      </div>
                    )}
                    {l.acted_at && (
                      <div className="mt-0.5 font-mono text-[10px] text-sol-muted tabular-nums">
                        {formatDate(l.acted_at)}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* 기본 메타 */}
        <dl className="mt-6 grid grid-cols-2 gap-y-2.5 border-b border-sol-border pb-5 text-sm sm:grid-cols-4">
          <dt className="text-xs font-semibold text-sol-muted">기안자</dt>
          <dd className="font-medium text-sol-deep">
            {doc.author?.name} ({doc.author?.position})
          </dd>
          <dt className="text-xs font-semibold text-sol-muted">기안일</dt>
          <dd className="font-mono text-xs text-sol-deep tabular-nums">{formatDate(doc.created_at)}</dd>
          <dt className="text-xs font-semibold text-sol-muted">제목</dt>
          <dd className="col-span-1 text-base font-bold text-sol-deep sm:col-span-3">{doc.title}</dd>
        </dl>

        {/* 양식별 상세 */}
        <div className="mt-6 space-y-6 text-sm">
          {doc.type === 'expense' && (
            <>
              <div className="grid gap-3 rounded-2xl border border-sol-border bg-sol-bg p-4 sm:grid-cols-3">
                <div>
                  <span className="text-xs font-semibold text-sol-muted">지급처 · </span>
                  <span className="font-medium text-sol-deep">{String(p.payee ?? '-')}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-sol-muted">계좌/수단 · </span>
                  <span className="font-medium text-sol-deep">{String(p.account ?? '-')}</span>
                </div>
                <div>
                  <span className="text-xs font-semibold text-sol-muted">집행예정일 · </span>
                  <span className="font-mono text-xs text-sol-deep tabular-nums">
                    {String(p.payDate ?? '-')}
                  </span>
                </div>
              </div>
              <table className="w-full border-collapse border border-sol-deep/35 text-sm">
                <thead className="bg-sol-recess text-xs text-sol-muted">
                  <tr>
                    <th className="border border-sol-deep/35 px-3.5 py-2.5 text-left font-semibold">항목</th>
                    <th className="border border-sol-deep/35 px-3.5 py-2.5 text-right font-semibold">금액</th>
                    <th className="border border-sol-deep/35 px-3.5 py-2.5 text-left font-semibold">비고</th>
                  </tr>
                </thead>
                <tbody>
                  {((p.items as ExpenseItem[]) ?? []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-sol-deep/35 px-3.5 py-2 text-sol-deep">{row.item}</td>
                      <td className="border border-sol-deep/35 px-3.5 py-2 text-right font-mono tabular-nums text-sol-deep">
                        {formatKRW(row.amount)}
                      </td>
                      <td className="border border-sol-deep/35 px-3.5 py-2 text-sol-muted">{row.note}</td>
                    </tr>
                  ))}
                  <tr className="bg-sol-recess font-semibold text-sol-deep">
                    <td className="border border-sol-deep/35 px-3.5 py-2.5">합계</td>
                    <td className="border border-sol-deep/35 px-3.5 py-2.5 text-right font-mono tabular-nums text-sol-forest">
                      {formatKRW(Number(p.totalAmount ?? 0))}
                    </td>
                    <td className="border border-sol-deep/35 px-3.5 py-2.5" />
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {doc.type === 'proposal' && (
            <div className="grid gap-3 rounded-2xl border border-sol-border bg-sol-bg p-4 sm:grid-cols-3">
              <div>
                <span className="text-xs font-semibold text-sol-muted">사업명 · </span>
                <span className="font-medium text-sol-deep">{String(p.projectName ?? '-')}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">소요예산 · </span>
                <span className="font-mono font-semibold text-sol-forest tabular-nums">
                  {formatKRW(Number(p.budget ?? 0))}
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">추진일정 · </span>
                <span className="text-sol-deep">{String(p.schedule ?? '-')}</span>
              </div>
            </div>
          )}

          {doc.type === 'trip' && (
            <div className="grid gap-3 rounded-2xl border border-sol-border bg-sol-bg p-4 sm:grid-cols-2">
              <div>
                <span className="text-xs font-semibold text-sol-muted">출장기간 · </span>
                <span className="font-mono text-xs text-sol-deep tabular-nums">
                  {String(p.tripStart ?? '')} ~ {String(p.tripEnd ?? '')}
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">출장지 · </span>
                <span className="font-medium text-sol-deep">{String(p.destination ?? '-')}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">동행자 · </span>
                <span className="text-sol-deep">{String(p.companions || '-')}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">여비 · </span>
                <span className="font-mono font-semibold text-sol-forest tabular-nums">
                  {formatKRW(Number(p.tripExpense ?? 0))}
                </span>
              </div>
            </div>
          )}

          {Boolean(p.content) && (
            <div className="min-h-36 whitespace-pre-wrap rounded-2xl border border-sol-border bg-sol-surface p-5 leading-[1.85] text-sol-deep">
              {String(p.content)}
            </div>
          )}

          {downloadUrl && (
            <div className="no-print border-t border-sol-border pt-4 text-sm">
              <span className="text-xs font-semibold text-sol-muted">첨부파일 · </span>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-sol-forest underline-offset-4 hover:underline"
              >
                {doc.attachment_name ?? '첨부파일 다운로드'}
              </a>
            </div>
          )}
        </div>

        {/* 결재 의견 이력 */}
        {lines.some((l) => l.comment) && (
          <div className="mt-8 border-t border-sol-border pt-5">
            <h2 className="text-xs font-bold tracking-wider text-sol-muted uppercase">결재 의견</h2>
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
          </div>
        )}
      </article>
    </div>
  );
}
