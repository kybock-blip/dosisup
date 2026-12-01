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
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">내 결재 대기</p>
          <p className="mt-1 text-2xl font-bold text-emerald-800">{todoCount}건</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">전체 진행중</p>
          <p className="mt-1 text-2xl font-bold text-amber-700">{pendingCount}건</p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">완료 / 반려</p>
          <p className="mt-1 text-2xl font-bold text-stone-700">{doneCount}건</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <Link
              key={t.key}
              href={`/intranet?tab=${t.key}`}
              className={`rounded-md px-3 py-1.5 text-sm ${
                tab === t.key
                  ? 'bg-emerald-800 font-medium text-white'
                  : 'border border-stone-200 bg-white text-stone-700 hover:bg-stone-100'
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>
        <Link
          href="/intranet/new"
          className="rounded-md bg-emerald-800 px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          + 새 기안 작성
        </Link>
      </div>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone-50 text-xs text-stone-500">
            <tr>
              <th className="px-4 py-3">문서번호</th>
              <th className="px-4 py-3">양식</th>
              <th className="px-4 py-3">제목</th>
              <th className="px-4 py-3">기안자</th>
              <th className="px-4 py-3">상태</th>
              <th className="px-4 py-3">기안일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-stone-400">
                  해당하는 결재 문서가 없습니다.
                </td>
              </tr>
            ) : (
              filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-stone-50">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-stone-500">
                    {doc.doc_no}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{DOC_TYPE_LABEL[doc.type]}</td>
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/intranet/docs/${doc.id}`} className="hover:text-emerald-800 hover:underline">
                      {doc.title}
                    </Link>
                    {isMyTurn(doc, userId) && (
                      <span className="ml-2 rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] text-white">
                        결재차례
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-stone-600">
                    {doc.author?.name ?? '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[doc.status]}`}>
                      {STATUS_LABEL[doc.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-stone-400">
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
