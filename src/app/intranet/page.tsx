import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import {
  DOC_TYPE_LABEL,
  STATUS_BADGE,
  STATUS_LABEL,
  formatDate,
  type ApprovalLine,
  type DocumentRow,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

function isMyTurn(doc: DocumentRow, userId: string): boolean {
  if (doc.status !== 'pending' && doc.status !== 'hold') return false;
  const waiting = (doc.approval_lines ?? [])
    .filter((l: ApprovalLine) => l.status === 'waiting' || l.status === 'hold')
    .sort((a, b) => a.step_order - b.step_order);
  return waiting[0]?.approver_id === userId;
}

export default async function IntranetDashboard({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab = 'all' } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const userId = user!.id;

  const { data } = await supabase
    .from('documents')
    .select(
      '*, author:profiles!documents_author_id_fkey(name, position), approval_lines(id, step_order, approver_id, status)',
    )
    .order('created_at', { ascending: false })
    .limit(100);

  const docs = (data ?? []) as unknown as DocumentRow[];
  const todoCount = docs.filter((d) => isMyTurn(d, userId)).length;
  const pendingCount = docs.filter((d) => d.status === 'pending' || d.status === 'hold').length;
  const doneCount = docs.filter((d) => d.status === 'approved' || d.status === 'rejected').length;

  const filtered = docs.filter((d) => {
    if (tab === 'todo') return isMyTurn(d, userId);
    if (tab === 'mine') return d.author_id === userId;
    if (tab === 'revision') return d.status === 'revision' || d.status === 'hold';
    if (tab === 'ref') return (d.reference_ids ?? []).includes(userId);
    if (tab === 'approved') return d.status === 'approved';
    if (tab === 'rejected') return d.status === 'rejected';
    return true;
  });

  const tabs = [
    { key: 'all', label: `전체 (${docs.length})` },
    { key: 'todo', label: `내 결재 대기 (${todoCount})` },
    { key: 'mine', label: '내 기안' },
    { key: 'revision', label: '검토·보류' },
    { key: 'ref', label: '참조' },
    { key: 'approved', label: '승인 완료' },
    { key: 'rejected', label: '반려' },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222] sm:text-[32px]">
          전자결재함
        </h1>
        <Link
          href="/intranet/new"
          className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28]"
        >
          새 기안 작성
        </Link>
      </div>

      {/* 결재 현황 요약 */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] p-5">
          <p className="text-[14px] font-semibold text-[#1b4d35]">내 결재 대기</p>
          <p className="mt-1.5 font-mono text-[28px] font-bold text-[#1b4d35] tabular-nums">
            {todoCount}
            <span className="ml-1 font-sans text-[15px] font-normal text-[#555e59]">건</span>
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-5">
          <p className="text-[14px] font-semibold text-[#222222]">진행중 / 보류</p>
          <p className="mt-1.5 font-mono text-[28px] font-bold text-[#222222] tabular-nums">
            {pendingCount}
            <span className="ml-1 font-sans text-[15px] font-normal text-[#555e59]">건</span>
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">완료 / 반려</p>
          <p className="mt-1.5 font-mono text-[28px] font-bold text-[#222222] tabular-nums">
            {doneCount}
            <span className="ml-1 font-sans text-[15px] font-normal text-[#555e59]">건</span>
          </p>
        </div>
      </div>

      {/* 필터 탭 */}
      <div className="flex flex-nowrap gap-4 overflow-x-auto border-b border-[#d8ddd9] sm:flex-wrap sm:overflow-visible">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`/intranet?tab=${t.key}`}
            className={`inline-flex min-h-[44px] shrink-0 items-center border-b-2 px-1 text-[15px] whitespace-nowrap transition-colors ${
              tab === t.key
                ? 'border-[#1b4d35] font-bold text-[#1b4d35]'
                : 'border-transparent font-medium text-[#555e59] hover:text-[#222222]'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="border-y border-[#d8ddd9] bg-[#f6f7f6] px-4 py-10 text-center text-[16px] text-[#555e59]">
            해당하는 결재 문서가 없습니다.
          </div>
        ) : (
          filtered.map((doc) => (
            <Link
              key={doc.id}
              href={`/intranet/docs/${doc.id}`}
              className="block rounded-[4px] border border-[#d8ddd9] bg-white p-4 transition-colors hover:border-[#1b4d35]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#1b4d35]">
                    {DOC_TYPE_LABEL[doc.type] ?? doc.type}
                  </span>
                  <span className="font-mono text-[#555e59] tabular-nums">{doc.doc_no}</span>
                </div>
                <span
                  className={`inline-block rounded-[4px] px-2.5 py-0.5 text-[13px] font-semibold ${STATUS_BADGE[doc.status]}`}
                >
                  {STATUS_LABEL[doc.status]}
                </span>
              </div>
              <p className="mt-2 text-[16px] font-bold text-[#222222]">{doc.title}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[14px] text-[#555e59]">
                <div className="flex flex-wrap items-center gap-2">
                  <span>{doc.author?.name ?? '-'}</span>
                  {isMyTurn(doc, userId) && (
                    <span className="rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 text-[13px] font-bold text-[#1b4d35]">
                      결재차례
                    </span>
                  )}
                  {doc.status === 'revision' && doc.author_id === userId && (
                    <span className="rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] px-2 py-0.5 text-[13px] font-bold text-[#7a4f0b]">
                      재상신 필요
                    </span>
                  )}
                </div>
                <span className="font-mono tabular-nums">{formatDate(doc.created_at)}</span>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* 데스크톱 결재 문서 테이블 */}
      <div className="hidden overflow-x-auto border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white md:block">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] text-[#222222]">
            <tr>
              <th className="px-4 py-3.5 font-semibold">문서번호</th>
              <th className="px-4 py-3.5 font-semibold">양식</th>
              <th className="px-4 py-3.5 font-semibold">제목</th>
              <th className="px-4 py-3.5 font-semibold">기안자</th>
              <th className="px-4 py-3.5 font-semibold">상태</th>
              <th className="px-4 py-3.5 font-semibold">기안일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#d8ddd9]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-[16px] text-[#555e59]">
                  해당하는 결재 문서가 없습니다.
                </td>
              </tr>
            ) : (
              filtered.map((doc) => (
                <tr key={doc.id} className="transition-colors hover:bg-[#f6f7f6]">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[14px] text-[#555e59] tabular-nums">
                    {doc.doc_no}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[14px] font-semibold text-[#1b4d35]">
                    {DOC_TYPE_LABEL[doc.type] ?? doc.type}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#222222]">
                    <Link
                      href={`/intranet/docs/${doc.id}`}
                      className="text-[16px] underline-offset-4 hover:text-[#1b4d35] hover:underline"
                    >
                      {doc.title}
                    </Link>
                    {isMyTurn(doc, userId) && (
                      <span className="ml-2 inline-block rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 text-[13px] font-bold text-[#1b4d35]">
                        결재차례
                      </span>
                    )}
                    {doc.status === 'revision' && doc.author_id === userId && (
                      <span className="ml-2 inline-block rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] px-2 py-0.5 text-[13px] font-bold text-[#7a4f0b]">
                        재상신 필요
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-[14px] text-[#555e59]">
                    {doc.author?.name ?? '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-block rounded-[4px] px-2.5 py-0.5 text-[13px] font-semibold ${STATUS_BADGE[doc.status]}`}
                    >
                      {STATUS_LABEL[doc.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-[14px] text-[#555e59] tabular-nums">
                    {formatDate(doc.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
