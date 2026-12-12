import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import ApprovalActions from '@/components/ApprovalActions';
import { KufpaSymbol } from '@/components/KufpaLogo';
import { formatFileSize } from '@/lib/boards';
import {
  DOC_TYPE_LABEL,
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
} from '@/lib/types';

export const dynamic = 'force-dynamic';

function formatShortMD(iso: string): string {
  if (!iso || iso.length < 10) return '';
  return `${iso.slice(5, 7)}/${iso.slice(8, 10)}`;
}

function formatDotDate(iso: string): string {
  if (!iso || iso.length < 10) return '';
  return `${iso.slice(0, 4)}. ${iso.slice(5, 7)}. ${iso.slice(8, 10)}.`;
}

function OfficialAssociationSealSvg() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="pointer-events-none absolute left-1/2 top-1/2 h-[68px] w-[68px] -translate-x-1/2 -translate-y-1/2 opacity-85"
      aria-label="사단법인 한국도시숲진흥협회장 직인"
    >
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="4"
        fill="none"
        stroke="#b91c1c"
        strokeWidth="3.5"
      />
      <rect
        x="11"
        y="11"
        width="78"
        height="78"
        rx="2"
        fill="none"
        stroke="#b91c1c"
        strokeWidth="1"
        opacity="0.7"
      />
      <text
        x="50"
        y="31"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="1"
      >
        사단법인
      </text>
      <text
        x="50"
        y="52"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="13.5"
        fontWeight="800"
        letterSpacing="1"
      >
        한국도시숲
      </text>
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize="12.5"
        fontWeight="800"
        letterSpacing="1"
      >
        진흥협회장인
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
  const approversList = lines.filter((l) => l.line_type !== 'agree');
  const cooperatorsList = lines.filter((l) => l.line_type === 'agree');

  const finalActedLine = [...lines]
    .reverse()
    .find((l) => l.status === 'approved' || l.status === 'final_approved' || l.status === 'delegated');
  const enforcedDate =
    doc.type === 'official' && typeof p.enforcedDate === 'string' && p.enforcedDate
      ? p.enforcedDate
      : finalActedLine?.acted_at ?? doc.created_at;

  const recipientText =
    doc.type === 'official'
      ? String(p.recipient || '내부결재')
      : `내부결재 (${DOC_TYPE_LABEL[doc.type] ?? doc.type})`;
  const viaText = doc.type === 'official' ? String(p.via ?? '') : '';
  const bodyText = typeof p.content === 'string' ? p.content.trimEnd() : '';
  const showEndMark = Boolean(bodyText) && !bodyText.endsWith('끝.');

  const receiverFooterText =
    references.length > 0
      ? references.map((r) => `${r.name}(${r.position})`).join(', ')
      : doc.type === 'official'
      ? String(p.recipient ?? '')
      : '';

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

      {/* 표준 공문서 A4 용지 영역 */}
      <article className="print-sheet mx-auto flex min-h-[297mm] w-full max-w-[210mm] flex-col justify-between border border-sol-border bg-white px-8 pt-16 pb-10 text-[#111111] shadow-sm sm:px-14 sm:pt-20 sm:pb-12">
        {/* 상단(두문 + 본문) */}
        <div>
          {/* 1. 두문: 슬로건 + 심볼 + 기관명 */}
          <header className="pb-6">
            <p className="text-center text-[11px] font-medium tracking-tight text-[#222222]">
              건강한 도시숲과 지속가능한 내일을 만듭니다
            </p>
            <div className="mt-2 flex items-center justify-between gap-4">
              <div className="w-14 shrink-0">
                <KufpaSymbol variant="color" className="h-14 w-14" />
              </div>
              <h1 className="text-center text-[22px] font-bold tracking-[0.04em] text-[#111111] sm:text-[25px]">
                사단법인 한국도시숲진흥협회
              </h1>
              <div aria-hidden="true" className="w-14 shrink-0" />
            </div>
          </header>

          {/* 2. 수신 · (경유) · 제목 */}
          <div className="mt-3 space-y-1.5 border-b-[1.5px] border-black pb-2 text-[14px] leading-[1.6] text-[#111111]">
            <div className="flex items-baseline gap-3">
              <span className="w-14 shrink-0 font-normal">수신</span>
              <span className="font-normal">{recipientText}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="w-14 shrink-0 font-normal">(경유)</span>
              <span>{viaText}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="w-14 shrink-0 font-normal">제목</span>
              <span className="font-medium">{doc.title}</span>
            </div>
          </div>

          {/* 3. 본문 및 양식별 표 */}
          <div className="mt-4 space-y-4 text-[13.5px] leading-[1.85] text-[#111111]">
            {bodyText && (
              <div className="whitespace-pre-wrap">{bodyText}</div>
            )}

            {doc.type === 'expense' && (
              <div className="space-y-2.5">
                <table className="w-full border-collapse border border-black text-[12.5px] leading-[1.5]">
                  <tbody>
                    <tr>
                      <th className="w-24 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                        사업비 구분
                      </th>
                      <td colSpan={3} className="border border-black px-2.5 py-1.5">
                        {doc.budget_category || String(p.budgetCategory ?? '-')}
                      </td>
                    </tr>
                    <tr>
                      <th className="w-24 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                        지급처
                      </th>
                      <td className="border border-black px-2.5 py-1.5">{String(p.payee ?? '-')}</td>
                      <th className="w-24 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                        집행예정일
                      </th>
                      <td className="border border-black px-2.5 py-1.5 font-mono tabular-nums">
                        {String(p.payDate || '-')}
                      </td>
                    </tr>
                    <tr>
                      <th className="border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                        계좌·결제수단
                      </th>
                      <td colSpan={3} className="border border-black px-2.5 py-1.5">
                        {String(p.account || '-')}
                      </td>
                    </tr>
                  </tbody>
                </table>

                <table className="w-full border-collapse border border-black text-[12.5px] leading-[1.5]">
                  <thead>
                    <tr className="bg-[#eaf0f6]">
                      <th className="w-10 border border-black px-2 py-1.5 text-center font-semibold">순</th>
                      <th className="border border-black px-2.5 py-1.5 text-center font-semibold">항목</th>
                      <th className="w-32 border border-black px-2.5 py-1.5 text-center font-semibold">금액</th>
                      <th className="border border-black px-2.5 py-1.5 text-center font-semibold">비고</th>
                    </tr>
                  </thead>
                  <tbody>
                    {((p.items as ExpenseItem[]) ?? []).map((row, idx) => (
                      <tr key={idx}>
                        <td className="border border-black px-2 py-1.5 text-center font-mono tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="border border-black px-2.5 py-1.5">{row.item}</td>
                        <td className="border border-black px-2.5 py-1.5 text-right font-mono tabular-nums">
                          {formatKRW(row.amount)}
                        </td>
                        <td className="border border-black px-2.5 py-1.5">{row.note}</td>
                      </tr>
                    ))}
                    <tr className="bg-[#f5f7fa] font-bold">
                      <td colSpan={2} className="border border-black px-2.5 py-1.5 text-center">
                        합계
                      </td>
                      <td className="border border-black px-2.5 py-1.5 text-right font-mono tabular-nums">
                        {formatKRW(Number(p.totalAmount ?? 0))}
                      </td>
                      <td className="border border-black px-2.5 py-1.5" />
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {doc.type === 'proposal' && (
              <table className="w-full border-collapse border border-black text-[12.5px] leading-[1.5]">
                <tbody>
                  <tr>
                    <th className="w-28 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      사업명
                    </th>
                    <td className="border border-black px-2.5 py-1.5">{String(p.projectName ?? '-')}</td>
                    <th className="w-28 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      소요예산
                    </th>
                    <td className="border border-black px-2.5 py-1.5 text-right font-mono font-semibold tabular-nums">
                      {formatKRW(Number(p.budget ?? 0))}
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      추진일정
                    </th>
                    <td colSpan={3} className="border border-black px-2.5 py-1.5">
                      {String(p.schedule || '-')}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}

            {doc.type === 'trip' && (
              <table className="w-full border-collapse border border-black text-[12.5px] leading-[1.5]">
                <tbody>
                  <tr>
                    <th className="w-28 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      출장기간
                    </th>
                    <td className="border border-black px-2.5 py-1.5 font-mono tabular-nums">
                      {String(p.tripStart ?? '')} ~ {String(p.tripEnd ?? '')}
                    </td>
                    <th className="w-28 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      출장지
                    </th>
                    <td className="border border-black px-2.5 py-1.5">{String(p.destination ?? '-')}</td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      동행자
                    </th>
                    <td className="border border-black px-2.5 py-1.5">{String(p.companions || '-')}</td>
                    <th className="border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      여비
                    </th>
                    <td className="border border-black px-2.5 py-1.5 text-right font-mono font-semibold tabular-nums">
                      {formatKRW(Number(p.tripExpense ?? 0))}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}

            {doc.type === 'leave_trip' && (
              <table className="w-full border-collapse border border-black text-[12.5px] leading-[1.5]">
                <tbody>
                  <tr>
                    <th className="w-28 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      신청구분
                    </th>
                    <td className="border border-black px-2.5 py-1.5 font-semibold">
                      {String(p.leaveType ?? '-')}
                    </td>
                    <th className="w-28 border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      기간·일수
                    </th>
                    <td className="border border-black px-2.5 py-1.5 font-mono tabular-nums">
                      {String(p.leaveStart ?? '')} ~ {String(p.leaveEnd ?? '')} ({String(p.leaveDays ?? 1)}일)
                    </td>
                  </tr>
                  <tr>
                    <th className="border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      행선지·사유
                    </th>
                    <td className="border border-black px-2.5 py-1.5">{String(p.leavePlace || '-')}</td>
                    <th className="border border-black bg-[#eaf0f6] px-2.5 py-1.5 text-center font-semibold">
                      비상연락처
                    </th>
                    <td className="border border-black px-2.5 py-1.5 font-mono tabular-nums">
                      {String(p.emergencyContact || '-')}
                    </td>
                  </tr>
                </tbody>
              </table>
            )}

            {showEndMark && <p className="pt-1 pl-4">끝.</p>}
          </div>
        </div>

        {/* 4~5. 발신명의(항상 수신자 바로 위) + 직인 + 결문(하단 고정 영역) */}
        <footer className="pt-8 text-[11.5px] leading-[1.55] text-[#111111]">
          <div className="mb-10 flex justify-center">
            <p className="inline-flex items-center text-[22px] font-bold tracking-[0.12em] text-[#111111] sm:text-[24px]">
              <span>한국도시숲진흥협회</span>
              <span className="relative inline-block tracking-normal">
                <span className="relative z-10">장</span>
                <OfficialAssociationSealSvg />
              </span>
            </p>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="w-14 shrink-0 text-[#222222]">수신자</span>
            <span>{receiverFooterText}</span>
          </div>

          <div aria-hidden="true" className="my-2 h-[6px] w-full bg-[#d4d4d4]" />

          {/* 결재선 가로 배치 */}
          <div className="flex flex-wrap items-end gap-x-8 gap-y-2.5 py-1">
            <div className="flex items-end gap-3">
              <span className="min-w-12 text-[#222222]">{doc.author?.position ?? '기안'}</span>
              <div className="flex flex-col leading-tight">
                <span className="font-mono text-[9.5px] text-[#333333] tabular-nums">
                  {formatShortMD(doc.created_at)}
                </span>
                <span className="text-[13px] font-bold text-[#111111]">
                  {doc.author?.name ?? '-'}
                </span>
              </div>
            </div>

            {approversList.map((l: ApprovalLine) => {
              const actorInfo = l.acted_by ? profileMap.get(l.acted_by) : null;
              const statusNote =
                l.status === 'final_approved'
                  ? '전결'
                  : l.status === 'delegated'
                  ? '대결'
                  : l.status === 'rejected'
                  ? '반려'
                  : l.status === 'revision'
                  ? '검토'
                  : l.status === 'hold'
                  ? '보류'
                  : '';
              return (
                <div key={l.id} className="flex items-end gap-3">
                  <span className="min-w-12 text-[#222222]">
                    {l.approver?.position ?? `결재${l.step_order}`}
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="font-mono text-[9.5px] text-[#333333] tabular-nums">
                      {l.acted_at
                        ? `${formatShortMD(l.acted_at)}${statusNote ? ` ${statusNote}` : ''}`
                        : '(대기)'}
                    </span>
                    <span className="text-[13px] font-bold text-[#111111]">
                      {l.approver?.name ?? '-'}
                      {l.status === 'delegated' && actorInfo && (
                        <span className="ml-1 text-[10px] font-normal text-[#333333]">
                          (대결:{actorInfo.name})
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 협조자(합의) 가로 배치 */}
          <div className="mt-2 flex flex-wrap items-end gap-x-8 gap-y-2 py-1">
            <span className="min-w-12 text-[#222222]">협조자</span>
            {cooperatorsList.map((l: ApprovalLine) => {
              const actorInfo = l.acted_by ? profileMap.get(l.acted_by) : null;
              return (
                <div key={l.id} className="flex items-end gap-3">
                  <span className="text-[#222222]">{l.approver?.position ?? '협조'}</span>
                  <div className="flex flex-col leading-tight">
                    <span className="font-mono text-[9.5px] text-[#333333] tabular-nums">
                      {l.acted_at ? formatShortMD(l.acted_at) : '(대기)'}
                    </span>
                    <span className="text-[13px] font-bold text-[#111111]">
                      {l.approver?.name ?? '-'}
                      {l.status === 'delegated' && actorInfo && (
                        <span className="ml-1 text-[10px] font-normal text-[#333333]">
                          (대결:{actorInfo.name})
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 시행·접수·주소·연락처 */}
          <div className="mt-4 space-y-1 text-[11px] leading-[1.5] text-[#111111]">
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-6">
                <span className="mr-3">시행</span>
                <span className="mr-5 font-mono">{doc.doc_no}</span>
                <span className="font-mono tabular-nums">
                  ( {formatDotDate(enforcedDate)} )
                </span>
              </div>
              <div className="col-span-6">
                <span className="mr-10">접수</span>
                <span>(</span>
                <span className="inline-block w-24" />
                <span>)</span>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-8">
                우 10679 경기도 수원시 영통구 청명로 100. 425동 1702호
              </div>
              <div className="col-span-4">/ http://www.dosisup.or.kr</div>
            </div>

            <div className="flex flex-wrap gap-x-8">
              <span>전화 010-3357-1234</span>
              <span>/전송</span>
              <span>/kybock@gmail.com</span>
              <span>/</span>
            </div>
          </div>
        </footer>
      </article>

      {/* 웹 전용 보조 카드 (인쇄 시 숨김) */}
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
    </div>
  );
}
