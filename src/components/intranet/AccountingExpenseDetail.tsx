'use client';

import Link from 'next/link';
import { buildUtf8BomCsv } from '@/lib/events-members';
import { formatKRW } from '@/lib/types';

export interface BudgetRow {
  id: string;
  fiscal_year: number;
  category: string;
  budget_amount: number;
  note: string;
  sort_order: number;
}

export interface ApprovedExpenseSummary {
  id: string;
  doc_no: string;
  title: string;
  category: string;
  amount: number;
  payee: string;
  payDate: string;
  authorName: string;
}

export interface MergedCategoryRow {
  category: string;
  budgetRow: BudgetRow | null;
  budgetAmount: number;
  spentAmount: number;
  remaining: number;
  rate: number;
  docs: ApprovedExpenseSummary[];
}

function triggerCsvDownload(csv: string, filename: string) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadSummaryCsv(selectedYear: number, rows: MergedCategoryRow[]) {
  const csv = buildUtf8BomCsv(
    ['회계연도', '사업 카테고리', '편성 예산(원)', '승인 집행액(원)', '잔액(원)', '집행률(%)', '집행 건수', '비고'],
    rows.map((r) => [
      selectedYear,
      r.category,
      r.budgetAmount,
      r.spentAmount,
      r.remaining,
      r.rate,
      r.docs.length,
      r.budgetRow?.note ?? '',
    ]),
  );
  triggerCsvDownload(csv, `KUFPA_${selectedYear}_예산집행요약.csv`);
}

export function downloadCategoryDocsCsv(selectedYear: number, row: MergedCategoryRow) {
  const csv = buildUtf8BomCsv(
    ['문서번호', '사업 카테고리', '제목', '기안자', '지급처', '집행일', '금액(원)'],
    row.docs.map((d) => [
      d.doc_no,
      d.category,
      d.title,
      d.authorName,
      d.payee,
      d.payDate,
      d.amount,
    ]),
  );
  triggerCsvDownload(
    csv,
    `KUFPA_${selectedYear}_${row.category.replace(/[^\w가-힣-]+/g, '_')}_지출내역.csv`,
  );
}

export function AccountingExpenseDetail({
  selectedYear,
  row,
}: {
  selectedYear: number;
  row: MergedCategoryRow;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-sol-mint bg-sol-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            APPROVED EXPENSES DETAIL
          </p>
          <h2 className="mt-1 text-lg font-bold text-sol-deep">
            {row.category} · 승인 지출결의서 내역 ({row.docs.length}건)
          </h2>
        </div>
        <button
          type="button"
          disabled={row.docs.length === 0}
          onClick={() => downloadCategoryDocsCsv(selectedYear, row)}
          className="rounded-full border border-sol-forest bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest hover:bg-sol-mint/40 disabled:opacity-40"
        >
          선택 항목 CSV 다운로드 ↓
        </button>
      </div>

      {row.docs.length === 0 ? (
        <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
          {selectedYear}년도에 승인 완료된 지출결의서가 없습니다.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-sol-border">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead className="border-b border-sol-border bg-sol-recess/80 text-sol-muted">
              <tr>
                <th className="px-3.5 py-3 font-semibold">문서번호</th>
                <th className="px-3.5 py-3 font-semibold">제목</th>
                <th className="px-3.5 py-3 font-semibold">기안자</th>
                <th className="px-3.5 py-3 font-semibold">지급처</th>
                <th className="px-3.5 py-3 font-semibold">집행일</th>
                <th className="px-3.5 py-3 text-right font-semibold">금액</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sol-border/70">
              {row.docs.map((d) => (
                <tr key={d.id} className="hover:bg-sol-bg/60">
                  <td className="whitespace-nowrap px-3.5 py-3 font-mono text-sol-muted tabular-nums">
                    {d.doc_no}
                  </td>
                  <td className="px-3.5 py-3 font-semibold text-sol-deep">
                    <Link
                      href={`/intranet/docs/${d.id}`}
                      className="underline-offset-4 hover:text-sol-forest hover:underline"
                    >
                      {d.title}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-sol-muted">{d.authorName}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-sol-deep">{d.payee || '-'}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 font-mono text-sol-muted tabular-nums">
                    {d.payDate}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono font-semibold text-sol-forest tabular-nums">
                    {formatKRW(d.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
