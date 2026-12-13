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
    <section className="space-y-4 rounded-[4px] border border-[#1b4d35]/30 bg-white p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#222222]">
            {row.category} · 승인 지출결의서 내역 ({row.docs.length}건)
          </h2>
        </div>
        <button
          type="button"
          disabled={row.docs.length === 0}
          onClick={() => downloadCategoryDocsCsv(selectedYear, row)}
          className="min-h-[44px] rounded-[6px] border border-[#1b4d35] bg-[#f6f7f6] px-4 py-2 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] disabled:opacity-40"
        >
          선택 항목 CSV 다운로드 ↓
        </button>
      </div>

      {row.docs.length === 0 ? (
        <p className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[15px] text-[#555e59]">
          {selectedYear}년도에 승인 완료된 지출결의서가 없습니다.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9]">
          <table className="w-full min-w-[640px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
            <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
              <tr>
                <th className="px-3.5 py-3 font-semibold">문서번호</th>
                <th className="px-3.5 py-3 font-semibold">제목</th>
                <th className="px-3.5 py-3 font-semibold">기안자</th>
                <th className="px-3.5 py-3 font-semibold">지급처</th>
                <th className="px-3.5 py-3 font-semibold">집행일</th>
                <th className="px-3.5 py-3 text-right font-semibold">금액</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d8ddd9]">
              {row.docs.map((d) => (
                <tr key={d.id} className="hover:bg-[#f6f7f6]">
                  <td className="whitespace-nowrap px-3.5 py-3 font-mono text-[#555e59] tabular-nums">
                    {d.doc_no}
                  </td>
                  <td className="px-3.5 py-3 font-semibold text-[#222222]">
                    <Link
                      href={`/intranet/docs/${d.id}`}
                      className="underline-offset-4 hover:text-[#1b4d35] hover:underline"
                    >
                      {d.title}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-[#555e59]">{d.authorName}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-[#222222]">{d.payee || '-'}</td>
                  <td className="whitespace-nowrap px-3.5 py-3 font-mono text-[#555e59] tabular-nums">
                    {d.payDate}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono font-semibold text-[#1b4d35] tabular-nums">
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
