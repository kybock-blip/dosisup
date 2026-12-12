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
      '*, author:profiles!documents_author_id_fkey(name, position), approval_lines(id, step_order, approver_id, status)'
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
    <div className="space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            SOLAR APPROVAL DASHBOARD
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">전자결재함</h1>
        </div>
        <Link
          href="/intranet/new"
          className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep"
        >
          + 새 기안 작성
        </Link>
      </div>

      {/* KPI 카드 */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-sol-mint bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-forest">내 결재 대기</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-sol-forest tabular-nums">
            {todoCount}
            <span className="ml-1 font-sans text-sm font-normal text-sol-muted">건</span>
          </p>
        </div>
        <div className="rounded-2xl border border-sol-amber/30 bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-amber">진행중 / 보류</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-sol-amber tabular-nums">
            {pendingCount}
            <span className="ml-1 font-sans text-sm font-normal text-sol-muted">건</span>
          </p>
        </div>
        <div className="rounded-2xl border border-sol-border bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-muted">완료 / 반려</p>
          <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-sol-deep tabular-nums">
            {doneCount}
            <span className="ml-1 font-sans text-sm font-normal text-sol-muted">건</span>
          </p>
        </div>
      </div>

      {/* 필터 탭 */}
      <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`/intranet?tab=${t.key}`}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-sm transition-all duration-[350ms] ease-[var(--ease-sol)] ${
              tab === t.key
                ? 'bg-sol-forest font-semibold text-sol-surface'
                : 'border border-sol-border bg-sol-surface text-sol-muted hover:border-sol-forest hover:text-sol-deep'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* 모바일 카드 목록 */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-sol-border bg-sol-surface px-4 py-10 text-center text-sm text-sol-muted">
            해당하는 결재 문서가 없습니다.
          </div>
        ) : (
          filtered.map((doc) => (
            <Link
              key={doc.id}
              href={`/intranet/docs/${doc.id}`}
              className="block rounded-2xl border border-sol-border bg-sol-surface p-4 transition-colors hover:border-sol-forest"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-sol-forest">
                    {DOC_TYPE_LABEL[doc.type] ?? doc.type}
                  </span>
                  <span className="font-mono text-sol-muted tabular-nums">{doc.doc_no}</span>
                </div>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[doc.status]}`}
                >
                  {STATUS_LABEL[doc.status]}
                </span>
              </div>
              <p className="mt-2 font-medium text-sol-deep">{doc.title}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-sol-muted">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span>{doc.author?.name ?? '-'}</span>
                  {isMyTurn(doc, userId) && (
                    <span className="rounded-full bg-sol-sun px-2 py-0.5 text-[10px] font-bold text-sol-deep">
                      결재차례
                    </span>
                  )}
                  {doc.status === 'revision' && doc.author_id === userId && (
                    <span className="rounded-full bg-sol-sun-soft px-2 py-0.5 text-[10px] font-bold text-sol-amber">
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
      <div className="hidden overflow-x-auto rounded-2xl border border-sol-border bg-sol-surface md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-sol-border bg-sol-recess/80 text-xs text-sol-muted">
            <tr>
              <th className="px-4 py-3.5 font-semibold">문서번호</th>
              <th className="px-4 py-3.5 font-semibold">양식</th>
              <th className="px-4 py-3.5 font-semibold">제목</th>
              <th className="px-4 py-3.5 font-semibold">기안자</th>
              <th className="px-4 py-3.5 font-semibold">상태</th>
              <th className="px-4 py-3.5 font-semibold">기안일</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sol-border/70">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-sm text-sol-muted">
                  해당하는 결재 문서가 없습니다.
                </td>
              </tr>
            ) : (
              filtered.map((doc) => (
                <tr key={doc.id} className="transition-colors hover:bg-sol-bg/70">
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-sol-muted tabular-nums">
                    {doc.doc_no}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold text-sol-forest">
                    {DOC_TYPE_LABEL[doc.type] ?? doc.type}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-sol-deep">
                    <Link
                      href={`/intranet/docs/${doc.id}`}
                      className="underline-offset-4 hover:text-sol-forest hover:underline"
                    >
                      {doc.title}
                    </Link>
                    {isMyTurn(doc, userId) && (
                      <span className="ml-2 inline-block rounded-full bg-sol-sun px-2 py-0.5 text-[10px] font-bold text-sol-deep">
                        결재차례
                      </span>
                    )}
                    {doc.status === 'revision' && doc.author_id === userId && (
                      <span className="ml-2 inline-block rounded-full bg-sol-sun-soft px-2 py-0.5 text-[10px] font-bold text-sol-amber">
                        재상신 필요
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-sol-muted">
                    {doc.author?.name ?? '-'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[doc.status]}`}
                    >
                      {STATUS_LABEL[doc.status]}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-sol-muted tabular-nums">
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
