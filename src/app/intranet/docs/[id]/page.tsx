import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import ApprovalActions from '@/components/ApprovalActions';
import { formatFileSize } from '@/lib/boards';
import {
  DOC_TYPE_LABEL,
  LINE_TYPE_LABEL,
  LOG_ACTION_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  formatDate,
  formatKRW,
  sanitizeDocAttachments,
  type ApprovalLine,
  type ApprovalLog,
  type DocAttachment,
  type DocumentRow,
  type ExpenseItem,
  type StepStatus,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

function ApprovalStampSvg({ status, name }: { status: StepStatus; name: string }) {
  if (status === 'waiting') return null;

  const isPositive = status === 'approved' || status === 'final_approved' || status === 'delegated';
  const isCrimson = status === 'rejected';
  const color = isCrimson ? '#9e2a2b' : isPositive ? '#1b4332' : '#8a5a10';
  const label = STATUS_LABEL[status];

  return (
    <svg
      viewBox="0 0 64 64"
      className="mx-auto mt-1 h-12 w-12"
      aria-label={`${name} ${label} 도장`}
    >
      <circle
        cx="32"
        cy="32"
        r="27"
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeDasharray={status === 'hold' || status === 'revision' ? '3 2' : undefined}
      />
      <circle cx="32" cy="32" r="23" fill="none" stroke={color} strokeWidth="0.8" opacity="0.55" />
      <text
        x="32"
        y="27"
        textAnchor="middle"
        fill={color}
        fontSize="10"
        fontWeight="700"
      >
        {label}
      </text>
      <text
        x="32"
        y="42"
        textAnchor="middle"
        fill={color}
        fontSize="9.5"
        fontWeight="600"
      >
        {name.slice(0, 4)}
      </text>
    </svg>
  );
}

function OfficialAssociationSealSvg() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-20 w-20 shrink-0"
      aria-label="사단법인 한국도시숲진흥협회 직인"
    >
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="6"
        fill="none"
        stroke="#9e2a2b"
        strokeWidth="3.2"
      />
      <rect
        x="11"
        y="11"
        width="78"
        height="78"
        rx="3"
        fill="none"
        stroke="#9e2a2b"
        strokeWidth="1"
        opacity="0.7"
      />
      <text
        x="50"
        y="30"
        textAnchor="middle"
        fill="#9e2a2b"
        fontSize="11"
        fontWeight="700"
        letterSpacing="1"
      >
        사단법인
      </text>
      <text
        x="50"
        y="50"
        textAnchor="middle"
        fill="#9e2a2b"
        fontSize="13"
        fontWeight="800"
        letterSpacing="1"
      >
        한국도시숲
      </text>
      <text
        x="50"
        y="69"
        textAnchor="middle"
        fill="#9e2a2b"
        fontSize="12"
        fontWeight="800"
        letterSpacing="1"
      >
        진흥협회장인
      </text>
      <text
        x="50"
        y="82"
        textAnchor="middle"
        fill="#9e2a2b"
        fontSize="7.5"
        fontWeight="600"
        opacity="0.8"
      >
        KUFPA OFFICIAL SEAL
      </text>
    </svg>
  );
}

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data }, { data: profileRows }, { data: logRows }] = await Promise.all([
    supabase
      .from('documents')
      .select(
        '*, author:profiles!documents_author_id_fkey(name, position), approval_lines(*, approver:profiles!approval_lines_approver_id_fkey(name, position))'
      )
      .eq('id', id)
      .single(),
    supabase.from('profiles').select('id, name, position'),
    supabase
      .from('approval_logs')
      .select('id, doc_id, actor_id, action, comment, created_at')
      .eq('doc_id', id)
      .order('created_at', { ascending: true }),
  ]);

  if (!data) notFound();

  const profileMap = new Map<string, { name: string; position: string }>();
  for (const pr of profileRows ?? []) {
    profileMap.set(pr.id, { name: pr.name, position: pr.position });
  }

  const doc = data as unknown as DocumentRow;
  const lines = [...(doc.approval_lines ?? [])].sort((a, b) => a.step_order - b.step_order);
  const canProcessStatus = doc.status === 'pending' || doc.status === 'hold';
  const currentWaiting = canProcessStatus
    ? lines.find((l) => l.status === 'waiting' || l.status === 'hold') ?? null
    : null;
  const canAct = Boolean(currentWaiting && currentWaiting.approver_id === user!.id);
  const canDelegate = Boolean(
    currentWaiting &&
      currentWaiting.approver_id !== user!.id &&
      doc.author_id !== user!.id
  );
  const canEditRevision = doc.status === 'revision' && doc.author_id === user!.id;

  // 다중 첨부 + 기존 단일 첨부 하위 호환
  const rawAttachments = sanitizeDocAttachments(doc.attachments);
  const attachmentList: DocAttachment[] =
    rawAttachments.length > 0
      ? rawAttachments
      : doc.attachment_path
      ? [{ name: doc.attachment_name ?? '첨부파일', path: doc.attachment_path }]
      : [];

  const resolvedAttachments = await Promise.all(
    attachmentList.map(async (att) => {
      if (att.url) return { ...att, href: att.url, isExternal: true };
      if (att.path) {
        const { data: signed } = await supabase.storage
          .from('attachments')
          .createSignedUrl(att.path, 3600);
        return { ...att, href: signed?.signedUrl ?? null, isExternal: false };
      }
      return { ...att, href: null, isExternal: false };
    })
  );

  const references = (doc.reference_ids ?? [])
    .map((rid) => profileMap.get(rid))
    .filter((v): v is { name: string; position: string } => Boolean(v));

  const logs: ApprovalLog[] = ((logRows ?? []) as ApprovalLog[]).map((log) => ({
    ...log,
    actor: log.actor_id ? profileMap.get(log.actor_id) ?? null : null,
  }));

  const p = doc.payload ?? {};
  const finalActedLine = [...lines]
    .reverse()
    .find((l) => l.status === 'approved' || l.status === 'final_approved' || l.status === 'delegated');
  const approvedDate = finalActedLine?.acted_at ?? doc.updated_at ?? doc.created_at;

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

      <ApprovalActions
        docId={doc.id}
        canAct={canAct}
        currentLineType={currentWaiting?.line_type ?? 'approve'}
        canDelegate={canDelegate}
        canEditRevision={canEditRevision}
      />

      {/* 공문서 A4 인쇄 영역 */}
      <article className="print-sheet rounded-3xl border border-sol-border bg-sol-surface p-8 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-sol-deep pb-6">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-semibold text-sol-forest">
              사단법인 한국도시숲진흥협회 · OFFICIAL DOCUMENT
            </p>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-sol-deep">
              {DOC_TYPE_LABEL[doc.type] ?? doc.type}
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
                    <div>{l.approver?.position ?? `결재 ${l.step_order}`}</div>
                    <div className="text-[10px] font-normal text-sol-muted">
                      ({LINE_TYPE_LABEL[l.line_type ?? 'approve']})
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="h-24 w-24 border border-sol-deep/40 bg-sol-surface px-2 py-1.5 align-middle">
                  <div className="font-semibold text-sol-deep">{doc.author?.name}</div>
                  <div className="mt-1 font-mono text-[10px] text-sol-muted tabular-nums">
                    {formatDate(doc.created_at)}
                  </div>
                </td>
                {lines.map((l: ApprovalLine) => {
                  const actorInfo = l.acted_by ? profileMap.get(l.acted_by) : null;
                  const stampName =
                    l.status === 'delegated' && actorInfo
                      ? actorInfo.name
                      : l.approver?.name ?? '결재';
                  return (
                    <td
                      key={l.id}
                      className="h-24 w-24 border border-sol-deep/40 bg-sol-surface px-2 py-1.5 align-middle"
                    >
                      <div className="font-semibold text-sol-deep">{l.approver?.name}</div>
                      <ApprovalStampSvg status={l.status} name={stampName} />
                      {l.status === 'delegated' && actorInfo && (
                        <div className="mt-0.5 text-[10px] font-medium text-sol-forest">
                          대결: {actorInfo.name}
                        </div>
                      )}
                      {l.acted_at && (
                        <div className="mt-0.5 font-mono text-[10px] text-sol-muted tabular-nums">
                          {formatDate(l.acted_at)}
                        </div>
                      )}
                    </td>
                  );
                })}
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
          {references.length > 0 && (
            <>
              <dt className="text-xs font-semibold text-sol-muted">참조자</dt>
              <dd className="col-span-1 text-xs text-sol-deep sm:col-span-3">
                {references.map((r) => `${r.name} (${r.position})`).join(', ')}
              </dd>
            </>
          )}
        </dl>

        {/* 양식별 상세 */}
        <div className="mt-6 space-y-6 text-sm">
          {doc.type === 'expense' && (
            <>
              {doc.budget_category && (
                <div className="rounded-xl border border-sol-mint bg-sol-recess/50 px-4 py-2 text-xs">
                  <span className="font-semibold text-sol-forest">사업비 구분 · </span>
                  <span className="font-semibold text-sol-deep">{doc.budget_category}</span>
                </div>
              )}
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

          {doc.type === 'official' && (
            <div className="grid gap-3 rounded-2xl border border-sol-border bg-sol-bg p-4 sm:grid-cols-3">
              <div>
                <span className="text-xs font-semibold text-sol-muted">수신처 · </span>
                <span className="font-medium text-sol-deep">{String(p.recipient ?? '-')}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">시행예정일 · </span>
                <span className="font-mono text-xs text-sol-deep tabular-nums">
                  {String(p.enforcedDate || '-')}
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">분류 · </span>
                <span className="text-sol-deep">{String(p.docCategory || '-')}</span>
              </div>
            </div>
          )}

          {doc.type === 'leave_trip' && (
            <div className="grid gap-3 rounded-2xl border border-sol-border bg-sol-bg p-4 sm:grid-cols-3">
              <div>
                <span className="text-xs font-semibold text-sol-muted">신청 구분 · </span>
                <span className="font-semibold text-sol-forest">{String(p.leaveType ?? '-')}</span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">기간 · </span>
                <span className="font-mono text-xs text-sol-deep tabular-nums">
                  {String(p.leaveStart ?? '')} ~ {String(p.leaveEnd ?? '')} ({String(p.leaveDays ?? 1)}일)
                </span>
              </div>
              <div>
                <span className="text-xs font-semibold text-sol-muted">행선지·사유 · </span>
                <span className="text-sol-deep">{String(p.leavePlace || '-')}</span>
              </div>
              {Boolean(p.emergencyContact) && (
                <div className="sm:col-span-3">
                  <span className="text-xs font-semibold text-sol-muted">비상연락처 · </span>
                  <span className="font-mono text-xs text-sol-deep">
                    {String(p.emergencyContact)}
                  </span>
                </div>
              )}
            </div>
          )}

          {Boolean(p.content) && (
            <div className="min-h-36 whitespace-pre-wrap rounded-2xl border border-sol-border bg-sol-surface p-5 leading-[1.85] text-sol-deep">
              {String(p.content)}
            </div>
          )}

          {resolvedAttachments.length > 0 && (
            <div className="no-print space-y-2 border-t border-sol-border pt-4 text-sm">
              <span className="block text-xs font-semibold text-sol-muted">
                첨부파일 및 외부 링크 ({resolvedAttachments.length})
              </span>
              <ul className="space-y-1.5">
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

        {/* 최종 승인 완료 시 협회 공식 직인 영역 */}
        {doc.status === 'approved' && (
          <footer className="mt-10 flex items-center justify-end gap-5 border-t-2 border-sol-deep/80 pt-6">
            <div className="text-right">
              <p className="font-mono text-xs text-sol-muted tabular-nums">
                최종 결재 확정일: {formatDate(approvedDate)}
              </p>
              <p className="mt-1 text-lg font-bold tracking-tight text-sol-deep">
                사단법인 한국도시숲진흥협회장
              </p>
            </div>
            <OfficialAssociationSealSvg />
          </footer>
        )}
      </article>

      {/* 감사 로그 (화면 전용) */}
      {logs.length > 0 && (
        <section className="no-print rounded-3xl border border-sol-border bg-sol-surface p-6">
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
    </div>
  );
}
