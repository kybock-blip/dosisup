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
    <div className="space-y-4">
      <div className="no-print flex items-center justify-between">
        <Link href="/intranet" className="text-sm text-stone-500 hover:underline">
          ← 결재함으로
        </Link>
        <span className={`rounded px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[doc.status]}`}>
          {STATUS_LABEL[doc.status]}
        </span>
      </div>

      <ApprovalActions docId={doc.id} canAct={canAct} />

      {/* 공문서 A4 인쇄 영역 */}
      <article className="print-sheet rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-stone-800 pb-6">
          <div>
            <p className="text-xs font-medium text-stone-500">사단법인 한국도시숲진흥협회</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-stone-900">
              {DOC_TYPE_LABEL[doc.type]}
            </h1>
            <p className="mt-2 font-mono text-xs text-stone-500">문서번호: {doc.doc_no}</p>
          </div>

          {/* 한국형 결재란 */}
          <table className="border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="border border-stone-400 bg-stone-50 px-3 py-1">기안</th>
                {lines.map((l: ApprovalLine) => (
                  <th key={l.id} className="border border-stone-400 bg-stone-50 px-3 py-1">
                    {l.approver?.position ?? `결재 ${l.step_order}`}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="h-16 w-20 border border-stone-400 px-2">
                  <div className="font-medium">{doc.author?.name}</div>
                  <div className="mt-1 text-[10px] text-stone-500">{formatDate(doc.created_at)}</div>
                </td>
                {lines.map((l: ApprovalLine) => (
                  <td key={l.id} className="h-16 w-20 border border-stone-400 px-2">
                    <div className="font-medium">{l.approver?.name}</div>
                    {l.status === 'approved' && (
                      <div className="mt-1 inline-block rounded-full border border-emerald-700 px-1.5 text-[10px] font-bold text-emerald-800">
                        승인
                      </div>
                    )}
                    {l.status === 'rejected' && (
                      <div className="mt-1 inline-block rounded-full border border-red-600 px-1.5 text-[10px] font-bold text-red-700">
                        반려
                      </div>
                    )}
                    {l.acted_at && (
                      <div className="mt-0.5 text-[10px] text-stone-400">{formatDate(l.acted_at)}</div>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* 기본 메타 */}
        <dl className="mt-6 grid grid-cols-2 gap-y-2 border-b border-stone-200 pb-4 text-sm sm:grid-cols-4">
          <dt className="text-stone-500">기안자</dt>
          <dd className="font-medium">{doc.author?.name} ({doc.author?.position})</dd>
          <dt className="text-stone-500">기안일</dt>
          <dd>{formatDate(doc.created_at)}</dd>
          <dt className="text-stone-500">제목</dt>
          <dd className="col-span-3 font-semibold text-stone-900">{doc.title}</dd>
        </dl>

        {/* 양식별 상세 */}
        <div className="mt-6 space-y-5 text-sm">
          {doc.type === 'expense' && (
            <>
              <div className="grid gap-2 rounded bg-stone-50 p-3 sm:grid-cols-3">
                <div><span className="text-stone-500">지급처: </span>{String(p.payee ?? '-')}</div>
                <div><span className="text-stone-500">계좌/수단: </span>{String(p.account ?? '-')}</div>
                <div><span className="text-stone-500">집행예정일: </span>{String(p.payDate ?? '-')}</div>
              </div>
              <table className="w-full border-collapse border border-stone-300 text-sm">
                <thead className="bg-stone-50">
                  <tr>
                    <th className="border border-stone-300 px-3 py-2 text-left">항목</th>
                    <th className="border border-stone-300 px-3 py-2 text-right">금액</th>
                    <th className="border border-stone-300 px-3 py-2 text-left">비고</th>
                  </tr>
                </thead>
                <tbody>
                  {((p.items as ExpenseItem[]) ?? []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="border border-stone-300 px-3 py-2">{row.item}</td>
                      <td className="border border-stone-300 px-3 py-2 text-right">{formatKRW(row.amount)}</td>
                      <td className="border border-stone-300 px-3 py-2">{row.note}</td>
                    </tr>
                  ))}
                  <tr className="bg-stone-50 font-semibold">
                    <td className="border border-stone-300 px-3 py-2">합계</td>
                    <td className="border border-stone-300 px-3 py-2 text-right">
                      {formatKRW(Number(p.totalAmount ?? 0))}
                    </td>
                    <td className="border border-stone-300 px-3 py-2" />
                  </tr>
                </tbody>
              </table>
            </>
          )}

          {doc.type === 'proposal' && (
            <div className="grid gap-2 rounded bg-stone-50 p-3 sm:grid-cols-3">
              <div><span className="text-stone-500">사업명: </span>{String(p.projectName ?? '-')}</div>
              <div><span className="text-stone-500">소요예산: </span>{formatKRW(Number(p.budget ?? 0))}</div>
              <div><span className="text-stone-500">추진일정: </span>{String(p.schedule ?? '-')}</div>
            </div>
          )}

          {doc.type === 'trip' && (
            <div className="grid gap-2 rounded bg-stone-50 p-3 sm:grid-cols-2">
              <div><span className="text-stone-500">출장기간: </span>{String(p.tripStart ?? '')} ~ {String(p.tripEnd ?? '')}</div>
              <div><span className="text-stone-500">출장지: </span>{String(p.destination ?? '-')}</div>
              <div><span className="text-stone-500">동행자: </span>{String(p.companions || '-')}</div>
              <div><span className="text-stone-500">여비: </span>{formatKRW(Number(p.tripExpense ?? 0))}</div>
            </div>
          )}

          {Boolean(p.content) && (
            <div className="min-h-32 whitespace-pre-wrap rounded border border-stone-200 p-4 leading-relaxed">
              {String(p.content)}
            </div>
          )}

          {downloadUrl && (
            <div className="no-print text-sm">
              <span className="text-stone-500">첨부파일: </span>
              <a
                href={downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-emerald-800 hover:underline"
              >
                {doc.attachment_name ?? '첨부파일 다운로드'}
              </a>
            </div>
          )}
        </div>

        {/* 결재 의견 이력 */}
        {lines.some((l) => l.comment) && (
          <div className="mt-8 border-t border-stone-200 pt-4">
            <h2 className="text-xs font-semibold text-stone-500">결재 의견</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {lines
                .filter((l) => l.comment)
                .map((l) => (
                  <li key={l.id}>
                    <span className="font-medium">{l.approver?.name} ({l.approver?.position}): </span>
                    <span className="text-stone-700">{l.comment}</span>
                  </li>
                ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
