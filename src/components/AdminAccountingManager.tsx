'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  deleteBudgetAction,
  seedYearBudgetsAction,
  upsertBudgetAction,
  type AccountingResult,
} from '@/app/intranet/admin/accounting/actions';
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

interface Props {
  selectedYear: number;
  availableYears: number[];
  budgets: BudgetRow[];
  expenses: ApprovedExpenseSummary[];
  budgetsTableReady: boolean;
}

interface MergedCategoryRow {
  category: string;
  budgetRow: BudgetRow | null;
  budgetAmount: number;
  spentAmount: number;
  remaining: number;
  rate: number;
  docs: ApprovedExpenseSummary[];
}

const INPUT_CLS =
  'rounded-xl border border-sol-border bg-sol-bg px-3 py-1.5 text-xs text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none';

export default function AdminAccountingManager({
  selectedYear,
  availableYears,
  budgets,
  expenses,
  budgetsTableReady,
}: Props) {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [newCategory, setNewCategory] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newNote, setNewNote] = useState('');
  const [feedback, setFeedback] = useState<AccountingResult | null>(null);
  const [isPending, startTransition] = useTransition();

  // 카테고리별 예산 + 승인 지출결의서 합산
  const expensesByCategory = new Map<string, ApprovedExpenseSummary[]>();
  for (const ex of expenses) {
    const list = expensesByCategory.get(ex.category) ?? [];
    list.push(ex);
    expensesByCategory.set(ex.category, list);
  }

  const seenCategories = new Set<string>();
  const rows: MergedCategoryRow[] = [];

  for (const b of budgets) {
    seenCategories.add(b.category);
    const docs = expensesByCategory.get(b.category) ?? [];
    const spentAmount = docs.reduce((s, d) => s + d.amount, 0);
    const budgetAmount = Number(b.budget_amount) || 0;
    const remaining = budgetAmount - spentAmount;
    const rate = budgetAmount > 0 ? Math.round((spentAmount / budgetAmount) * 1000) / 10 : 0;
    rows.push({
      category: b.category,
      budgetRow: b,
      budgetAmount,
      spentAmount,
      remaining,
      rate,
      docs,
    });
  }

  for (const [cat, docs] of expensesByCategory.entries()) {
    if (seenCategories.has(cat)) continue;
    const spentAmount = docs.reduce((s, d) => s + d.amount, 0);
    rows.push({
      category: cat,
      budgetRow: null,
      budgetAmount: 0,
      spentAmount,
      remaining: -spentAmount,
      rate: 0,
      docs,
    });
  }

  const totalBudget = rows.reduce((s, r) => s + r.budgetAmount, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spentAmount, 0);
  const totalRemaining = totalBudget - totalSpent;
  const totalRate = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 1000) / 10 : 0;

  const activeCategoryRow =
    rows.find((r) => r.category === selectedCategory) ??
    rows.find((r) => r.docs.length > 0) ??
    rows[0] ??
    null;

  function handleSaveRow(formData: FormData) {
    setFeedback(null);
    startTransition(async () => {
      const res = await upsertBudgetAction(formData);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    const fd = new FormData();
    fd.set('fiscal_year', String(selectedYear));
    fd.set('category', newCategory.trim());
    fd.set('budget_amount', newAmount || '0');
    fd.set('note', newNote.trim());
    fd.set('sort_order', String(budgets.length + 1));
    setFeedback(null);
    startTransition(async () => {
      const res = await upsertBudgetAction(fd);
      setFeedback(res);
      if (res.ok) {
        setNewCategory('');
        setNewAmount('');
        setNewNote('');
        router.refresh();
      }
    });
  }

  function handleSeedDefaults() {
    setFeedback(null);
    startTransition(async () => {
      const res = await seedYearBudgetsAction(selectedYear);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function handleDelete(id: string, category: string) {
    if (!window.confirm(`"${category}" 예산 항목을 삭제하시겠습니까?`)) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteBudgetAction(id);
      setFeedback(res);
      if (res.ok) router.refresh();
    });
  }

  function downloadSummaryCsv() {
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
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KUFPA_${selectedYear}_예산집행요약.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function downloadCategoryDocsCsv(row: MergedCategoryRow) {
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
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KUFPA_${selectedYear}_${row.category.replace(/[^\w가-힣-]+/g, '_')}_지출내역.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {!budgetsTableReady && (
        <div
          role="status"
          className="rounded-2xl border border-sol-amber/30 bg-sol-sun-soft p-4 text-xs leading-relaxed text-sol-amber"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/004_budgets.sql</code>을 실행하면 연도별 예산 편성 및 기본 8개 항목 시드가 생성됩니다.
        </div>
      )}

      {/* 회계연도 선택 + 액션 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-sol-muted">회계연도:</span>
          {availableYears.map((y) => (
            <Link
              key={y}
              href={`/intranet/admin/accounting?year=${y}`}
              className={`rounded-full px-4 py-1.5 font-mono text-xs font-semibold transition-colors ${
                y === selectedYear
                  ? 'bg-sol-forest text-sol-surface'
                  : 'border border-sol-border bg-sol-surface text-sol-deep hover:border-sol-forest'
              }`}
            >
              {y}년
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isPending || !budgetsTableReady}
            onClick={handleSeedDefaults}
            className="rounded-full border border-sol-forest bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-forest hover:bg-sol-recess disabled:opacity-50"
          >
            기본 8개 항목 생성
          </button>
          <button
            type="button"
            disabled={rows.length === 0}
            onClick={downloadSummaryCsv}
            className="rounded-full border border-sol-border bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-deep hover:border-sol-forest disabled:opacity-40"
          >
            집행 요약 CSV ↓
          </button>
        </div>
      </div>

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`rounded-2xl border px-4 py-2.5 text-sm ${
            feedback.ok
              ? 'border-sol-forest/30 bg-sol-mint/35 text-sol-deep'
              : 'border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {/* KPI 카드 4종 */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sol-border bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-muted">{selectedYear}년 편성 예산</p>
          <p className="mt-2 font-mono text-2xl font-bold text-sol-deep tabular-nums">
            {formatKRW(totalBudget)}
          </p>
        </div>
        <div className="rounded-2xl border border-sol-mint bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-forest">승인 집행액 ({expenses.length}건)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-sol-forest tabular-nums">
            {formatKRW(totalSpent)}
          </p>
        </div>
        <div className="rounded-2xl border border-sol-border bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-muted">예산 잔액</p>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              totalRemaining < 0 ? 'text-sol-crimson' : 'text-sol-deep'
            }`}
          >
            {formatKRW(totalRemaining)}
          </p>
        </div>
        <div className="rounded-2xl border border-sol-amber/30 bg-sol-surface p-5">
          <p className="text-xs font-semibold text-sol-amber">전체 집행률</p>
          <p className="mt-2 font-mono text-2xl font-bold text-sol-amber tabular-nums">
            {totalRate}%
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-sol-recess">
            <div
              className={`h-full rounded-full transition-all ${
                totalRate > 100 ? 'bg-sol-crimson' : 'bg-sol-forest'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, totalRate))}%` }}
            />
          </div>
        </div>
      </section>

      {/* 카테고리별 예산 · 집행 표 */}
      <section className="space-y-4 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-sol-deep">사업 카테고리별 예산·집행 현황</h2>
            <p className="mt-0.5 text-xs text-sol-muted">
              카테고리를 클릭하면 아래에서 해당 항목의 승인 완료 지출결의서 상세 내역을 확인할 수 있습니다.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-sol-border">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="border-b border-sol-border bg-sol-recess/80 text-sol-muted">
              <tr>
                <th className="px-3.5 py-3 font-semibold">사업 카테고리</th>
                <th className="px-3.5 py-3 font-semibold">편성 예산액 (원)</th>
                <th className="px-3.5 py-3 text-right font-semibold">승인 집행액</th>
                <th className="px-3.5 py-3 text-right font-semibold">잔액</th>
                <th className="px-3.5 py-3 text-right font-semibold">집행률</th>
                <th className="px-3.5 py-3 text-right font-semibold">건수</th>
                <th className="px-3.5 py-3 font-semibold">비고 · 저장</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sol-border/70">
              {rows.map((r) => {
                const isActive = activeCategoryRow?.category === r.category;
                return (
                  <tr
                    key={r.category}
                    className={isActive ? 'bg-sol-recess/45' : 'hover:bg-sol-bg/60'}
                  >
                    <td className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(r.category)}
                        className="text-left font-bold text-sol-deep hover:text-sol-forest hover:underline underline-offset-4"
                      >
                        {r.category}
                      </button>
                    </td>
                    <td className="px-3.5 py-3" colSpan={1}>
                      <form
                        id={`budget-form-${r.category}`}
                        action={handleSaveRow}
                        className="flex items-center gap-1.5"
                      >
                        <input type="hidden" name="fiscal_year" value={selectedYear} />
                        <input type="hidden" name="category" value={r.category} />
                        <input
                          type="hidden"
                          name="sort_order"
                          value={r.budgetRow?.sort_order ?? 99}
                        />
                        <input
                          name="budget_amount"
                          type="number"
                          min={0}
                          aria-label={`${r.category} 편성 예산액`}
                          defaultValue={r.budgetAmount}
                          className={`w-32 text-right font-mono tabular-nums ${INPUT_CLS}`}
                        />
                      </form>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono font-semibold text-sol-forest tabular-nums">
                      {formatKRW(r.spentAmount)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3.5 py-3 text-right font-mono font-semibold tabular-nums ${
                        r.remaining < 0 ? 'text-sol-crimson' : 'text-sol-deep'
                      }`}
                    >
                      {formatKRW(r.remaining)}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono tabular-nums text-sol-muted">
                      {r.budgetAmount > 0 ? `${r.rate}%` : '-'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono tabular-nums">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(r.category)}
                        className="rounded-full bg-sol-recess px-2.5 py-0.5 font-semibold text-sol-forest hover:bg-sol-mint/50"
                      >
                        {r.docs.length}건
                      </button>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          form={`budget-form-${r.category}`}
                          name="note"
                          aria-label={`${r.category} 비고`}
                          defaultValue={r.budgetRow?.note ?? ''}
                          placeholder="비고"
                          className={`w-28 ${INPUT_CLS}`}
                        />
                        <button
                          form={`budget-form-${r.category}`}
                          type="submit"
                          disabled={isPending || !budgetsTableReady}
                          className="shrink-0 rounded-full bg-sol-forest px-3 py-1 text-[11px] font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50"
                        >
                          저장
                        </button>
                        {r.budgetRow && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(r.budgetRow!.id, r.category)}
                            className="shrink-0 text-[11px] font-semibold text-sol-crimson hover:underline disabled:opacity-50"
                          >
                            삭제
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* 신규 예산 카테고리 추가 */}
        <form
          onSubmit={handleAddCategory}
          className="flex flex-wrap items-end gap-2 rounded-2xl border border-sol-border bg-sol-bg/70 p-4"
        >
          <div className="min-w-[200px] flex-1">
            <label htmlFor="new-b-cat" className="block text-xs font-semibold text-sol-muted">
              새 사업·예산 항목 추가
            </label>
            <input
              id="new-b-cat"
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="예: 특별 위탁사업비"
              className={`mt-1 w-full bg-sol-surface ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="new-b-amt" className="block text-xs font-semibold text-sol-muted">
              예산액 (원)
            </label>
            <input
              id="new-b-amt"
              type="number"
              min={0}
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="0"
              className={`mt-1 w-36 bg-sol-surface font-mono ${INPUT_CLS}`}
            />
          </div>
          <div>
            <label htmlFor="new-b-note" className="block text-xs font-semibold text-sol-muted">
              비고
            </label>
            <input
              id="new-b-note"
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="메모"
              className={`mt-1 w-40 bg-sol-surface ${INPUT_CLS}`}
            />
          </div>
          <button
            type="submit"
            disabled={isPending || !budgetsTableReady}
            className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50"
          >
            + 항목 추가
          </button>
        </form>
      </section>

      {/* 선택 카테고리 승인 지출결의서 상세 내역 */}
      {activeCategoryRow && (
        <section className="space-y-4 rounded-3xl border border-sol-mint bg-sol-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                APPROVED EXPENSES DETAIL
              </p>
              <h2 className="mt-1 text-lg font-bold text-sol-deep">
                {activeCategoryRow.category} · 승인 지출결의서 내역 ({activeCategoryRow.docs.length}건)
              </h2>
            </div>
            <button
              type="button"
              disabled={activeCategoryRow.docs.length === 0}
              onClick={() => downloadCategoryDocsCsv(activeCategoryRow)}
              className="rounded-full border border-sol-forest bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest hover:bg-sol-mint/40 disabled:opacity-40"
            >
              선택 항목 CSV 다운로드 ↓
            </button>
          </div>

          {activeCategoryRow.docs.length === 0 ? (
            <p className="rounded-2xl border border-sol-border bg-sol-bg p-6 text-sm text-sol-muted">
              {selectedYear}년도에 승인 완료된 지출결의서가 없습니다.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-sol-border">
              <table className="w-full border-collapse text-left text-xs">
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
                  {activeCategoryRow.docs.map((d) => (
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
                      <td className="whitespace-nowrap px-3.5 py-3 text-sol-muted">
                        {d.authorName}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-3 text-sol-deep">
                        {d.payee || '-'}
                      </td>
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
      )}
    </div>
  );
}
