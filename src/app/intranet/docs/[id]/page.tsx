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
      <div className="no-print flex items-center justify-between border-b border-rule pb-3">
        <Link
          href="/intranet"
          className="font-mono text-xs text-muted underline-offset-4 hover:text-forest hover:underline"
        >
          ← 결재함으로
        </Link>
        <span className={`px-2.5 py-1 font-mono text-xs font-medium ${STATUS_BADGE[doc.status]}`}>
          {STATUS_LABEL[doc.status]}
        </span>
      </div>

      <ApprovalActions docId={doc.id} canAct={canAct} />

      {/* 공문서 A4 인쇄 영역 */}
      <article className="print-sheet border border-ink/25 bg-surface p-8 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-rule-strong pb-6">
          <div>
            <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
              사단법인 한국도시숲진흥협회 · OFFICIAL DOCUMENT
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink">
              {DOC_TYPE_LABEL[doc.type]}
            </h1>
            <p className="mt-2 font-mono text-xs text-muted tabular-nums">
              문서번호: {doc.doc_no}
            </p>
          </div>

          {/* 한국형 결재란 */}
          <table className="border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="border border-ink/50 bg-recess px-3 py-1.5 font-medium text-ink">
                  기안
                </th>
                {lines.map((l: ApprovalLine) => (
                  <th
                    key={l.id}
                    className="border border-ink/50 bg-recess px-3 py-1.5 font-medium text-ink"
                  >
                    {l.approver?.position ?? `결재 ${l.step_order}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="h-18 w-22 border border-ink/50 bg-surface px-2">
                  <div className="font-semibold text-ink">{doc.author?.name}</div>
                  <div className="mt-1 font-mono text-[10px] text-muted tabular-nums">
                    {formatDate(doc.created_at)}
                  </div>
                </td>
                {lines.map((l: ApprovalLine) => (
                  <td key={l.id} className="h-18 w-22 border border-ink/50 bg-surface px-2">
                    <div className="font-semibold text-ink">{l.approver?.name}</div>
                    {l.status === 'approved' && (
                      <div className="mt-1 inline-block border border-forest px-1.5 font-mono text-[10px] font-bold text-forest">
                        승인
                      </div>
                    )}
                    {l.status === 'rejected' && (
                      <div className="mt-1 inline-block border border-crimson px-1.5 font-mono text-[10px] font-bold text-crimson">
                        반려
                      </div>
                    )}
                    {l.acted_at && (
                      <div className="mt-0.5 font-mono text-[10px] text-muted tabular-nums">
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
        <dl className="mt-6 grid grid-cols-2 gap-y-2.5 border-b border-rule pb-5 text-sm sm:grid-cols-4">
          <dt className="font-mono text-xs text-muted">기안자</dt>
          <dd className="font-medium text-ink">
            {doc.author?.name} ({doc.author?.position})
          </dd>
          <dt className="font-mono text-xs text-muted">기안일</dt>
          <dd className="font-mono text-xs text-ink tabular-nums">{formatDate(doc.created_at)}</dd>
          <dt className="font-mono text-xs text-muted">제목</dt>
          <dd className="col-span-1 font-serif text-base font-bold text-ink sm:col-span-3">{doc.title}</dd>
        </dl>

        {/* 양식별 상세 */}
        <div className="mt-6 space-y-6 text-sm">
          {doc.type === 'expense' && (
            <>
              <div className="grid gap-3 border border-rule bg-paper p-4 sm:grid-cols-3">
                <div>
                  <span className="font-mono text-xs text-muted">지급처 · </span>
                  <span className="font-medium text-ink">{String(p.payee ?? '-')}</span>
                </div>
                <div>
                  <span className="font-mono text-xs text-muted">계좌/수단 · </span>
                  <span className="font-medium text-ink">{String(p.account ?? '-')}</span>
                </div>
                <div>
                  <span className="font-mono text-xs text-muted">집행예정일 · </span>
                  <span className="font-mono text-xs text-ink tabular-nums">
                    {String(p.payDate ?? '-')}
                  </span>
                </div>
              </div>
              <table className="w-full border-collapse border border-ink/40 text-sm">
                <thead className="bg-recess font-mono text-xs text-muted">
                  <tr>
                    <th className="border border-ink/40 px-3.5 py-2.5 text-left font-semibold">항목</th>
                    <th className="border border-ink/40 px-3.5 py-2.5 text-right font-semibold">금액</th>
                    <th className="border border-ink/40 px-3.5 py-2.5 text-left font-semibold">비고</th>
                  </tr>
                </thead>
                <tbody>
                  {((p.items as ExpenseItem[]) ?? []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-ink/40 px-3.5 py-2 text-ink">{row.item}</td>
                      <td className="border border-ink/40 px-3.5 py-2 text-right font-mono tabular-nums text-ink">
                        {formatKRW(row.amount)}
                      </td>
                      <td className="border border-ink/40 px-3.5 py-2 text-muted">{row.note}</td>
                    </tr>
                  ))}
                  <tr className="bg-recess font-semibold text-ink">
                    <td className="border border-ink/40 px-3.5 py-2.5">합계</td>
                    <td className="border border-ink/40 px-3.5 py-2.5 text-right font-mono tabular-nums text-forest">
                      {formatKRW(Number(p.totalAmount ?? 0))}
                    </td>
                    <td className="border border-ink/40 px-3.5 py-2.5" />
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {doc.type === 'proposal' && (
            <div className="grid gap-3 border border-rule bg-paper p-4 sm:grid-cols-3">
              <div>
                <span className="font-mono text-xs text-muted">사업명 · </span>
                <span className="font-medium text-ink">{String(p.projectName ?? '-')}</span>
              </div>
              <div>
                <span className="font-mono text-xs text-muted">소요예산 · </span>
                <span className="font-mono font-semibold text-forest tabular-nums">
                  {formatKRW(Number(p.budget ?? 0))}
                </span>
              </div>
              <div>
                <span className="font-mono text-xs text-muted">추진일정 · </span>
                <span className="text-ink">{String(p.schedule ?? '-')}</span>
              </div>
            </div>
          )}

          {doc.type === 'trip' && (
            <div className="grid gap-3 border border-rule bg-paper p-4 sm:grid-cols-2">
              <div>
                <span className="font-mono text-xs text-muted">출장기간 · </span>
                <span className="font-mono text-xs text-ink tabular-nums">
                  {String(p.tripStart ?? '')} ~ {String(p.tripEnd ?? '')}
                </span>
              </div>
              <div>
                <span className="font-mono text-xs text-muted">출장지 · </span>
                <span className="font-medium text-ink">{String(p.destination ?? '-')}</span>
              </div>
              <div>
                <span className="font-mono text-xs text-muted">동행자 · </span>
                <span className="text-ink">{String(p.companions || '-')}</span>
              </div>
              <div>
                <span className="font-mono text-xs text-muted">여비 · </span>
                <span className="font-mono font-semibold text-forest tabular-nums">
                  {formatKRW(Number(p.tripExpense ?? 0))}
                </span>
              </div>
            </div>
          )}

          {Boolean(p.content) && (
            <div className="min-h-36 whitespace-pre-wrap border border-rule bg-surface p-5 leading-[1.85] text-ink">
              {String(p.content)}
            </div>
          )}

          {downloadUrl && (
            <div className="no-print border-t border-rule pt-4 text-sm">
              <span className="font-mono text-xs text-muted">ATTACHMENT · </span>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-forest underline-offset-4 hover:underline"
              >
                {doc.attachment_name ?? '첨부파일 다운로드'}
              </a>
            </div>
          )}
        </div>

        {/* 결재 의견 이력 */}
        {lines.some((l) => l.comment) && (
          <div className="mt-8 border-t border-rule-strong pt-5">
            <h2 className="font-mono text-xs font-semibold tracking-wider text-muted uppercase">
              결재 의견
            </h2>
            <ul className="mt-3 divide-y divide-rule text-sm">
              {lines
                .filter((l) => l.comment)
                .map((l) => (
                  <li key={l.id} className="py-2.5 first:pt-0">
                    <span className="font-semibold text-ink">
                      {l.approver?.name} ({l.approver?.position})
                    </span>
                    <span className="ml-2 text-muted">{l.comment}</span>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
