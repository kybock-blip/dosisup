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
  if (doc.status !== 'pending') return false;
  const waiting = (doc.approval_lines ?? [])
    .filter((l: ApprovalLine) => l.status === 'waiting')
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
  const { data: { user } } = await supabase.auth.getUser();
  const userId = user!.id;

  const { data } = await supabase
    .from('documents')
    .select(
      'id, doc_no, type, title, author_id, status, created_at, author:profiles!documents_author_id_fkey(name, position), approval_lines(id, step_order, approver_id, status)'
    )
    .order('created_at', { ascending: false })
    .limit(100);

  const docs = (data ?? []) as unknown as DocumentRow[];
  const todoCount = docs.filter((d) => isMyTurn(d, userId)).length;
  const pendingCount = docs.filter((d) => d.status === 'pending').length;
  const doneCount = docs.filter((d) => d.status !== 'pending').length;

  const filtered = docs.filter((d) => {
    if (tab === 'todo') return isMyTurn(d, userId);
    if (tab === 'mine') return d.author_id === userId;
    if (tab === 'approved') return d.status === 'approved';
    if (tab === 'rejected') return d.status === 'rejected';
    return true;
  });

  const tabs = [
    { key: 'all', label: `전체 (${docs.length})` },
    { key: 'todo', label: `내 결재 대기 (${todoCount})` },
    { key: 'mine', label: '내 기안' },
    { key: 'approved', label: '승인 완료' },
    { key: 'rejected', label: '반려' },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b-2 border-rule-strong pb-3">
        <p className="font-mono text-[11px] tracking-wider text-forest uppercase">
          APPROVAL INBOX
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold text-ink">전자결재함</h1>
      </div>

      {/* KPI 대장 */}
      <div className="grid border-t-2 border-t-rule-strong border-b border-l border-rule bg-surface sm:grid-cols-3">
        <div className="border-r border-rule p-5">
          <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
            01 · ACTION REQUIRED
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-sm font-medium text-ink">내 결재 대기</span>
            <span className="font-serif text-3xl font-bold text-forest tabular-nums">
              {todoCount}
              <span className="ml-0.5 font-sans text-sm font-normal text-muted">건</span>
            </span>
          </div>
        </div>
        <div className="border-t border-r border-rule p-5 sm:border-t-0">
          <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
            02 · IN PROGRESS
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-sm font-medium text-ink">전체 진행중</span>
            <span className="font-serif text-3xl font-bold text-earth tabular-nums">
              {pendingCount}
              <span className="ml-0.5 font-sans text-sm font-normal text-muted">건</span>
            </span>
          </div>
        </div>
        <div className="border-t border-r border-rule p-5 sm:border-t-0">
          <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
            03 · ARCHIVED
          </p>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-sm font-medium text-ink">완료 / 반려</span>
            <span className="font-serif text-3xl font-bold text-ink tabular-nums">
              {doneCount}
              <span className="ml-0.5 font-sans text-sm font-normal text-muted">건</span>
            </span>
          </div>
        </div>
      </div>

      {/* 필터 탭 & 기안 버튼 */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-3">
        <div className="flex flex-wrap gap-1">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={`/intranet?tab=${t.key}`}
              className={`border px-3.5 py-1.5 text-sm transition-colors ${
                tab === t.key
                  ? 'border-forest bg-forest font-medium text-surface'
                  : 'border-rule bg-surface text-muted hover:border-ink hover:text-ink'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <Link
          href="/intranet/new"
          className="border border-ink bg-ink px-4 py-1.5 font-mono text-xs font-medium text-surface transition-colors hover:border-forest hover:bg-forest"
        >
          + 새 기안 작성
        </Link>
      </div>

      {/* 결재 문서 테이블 */}
      <div className="overflow-x-auto border border-rule bg-surface">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-rule-strong bg-recess font-mono text-xs text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">문서번호</th>
              <th className="px-4 py-3 font-semibold">양식</th>
              <th className="px-4 py-3 font-semibold">제목</th>
              <th className="px-4 py-3 font-semibold">기안자</th>
              <th className="px-4 py-3 font-semibold">상태</th>
              <th className="px-4 py-3 font-semibold">기안일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-muted">
                  해당하는 결재 문서가 없습니다.
                </td>
              </tr>
            ) : (
              filtered.map((doc) => (
                <tr key={doc.id} className="transition-colors hover:bg-paper">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-muted tabular-nums">
                    {doc.doc_no}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-medium text-ink">
                    {DOC_TYPE_LABEL[doc.type]}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-ink">
                    <Link
                      href={`/intranet/docs/${doc.id}`}
                      className="underline-offset-4 hover:text-forest hover:underline"
                    >
                      {doc.title}
                    </Link>
                    {isMyTurn(doc, userId) && (
                      <span className="ml-2 inline-block border border-forest bg-forest px-1.5 py-0.5 font-mono text-[10px] font-medium text-surface">
                        결재차례
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                    {doc.author?.name ?? '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className={`inline-block px-2 py-0.5 font-mono text-[11px] font-medium ${STATUS_BADGE[doc.status]}`}>
                      {STATUS_LABEL[doc.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-muted tabular-nums">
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
