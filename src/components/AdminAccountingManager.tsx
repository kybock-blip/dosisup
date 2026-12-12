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
import { formatKRW } from '@/lib/types';
import {
  AccountingExpenseDetail,
  downloadSummaryCsv,
  type ApprovedExpenseSummary,
  type BudgetRow,
  type MergedCategoryRow,
} from './intranet/AccountingExpenseDetail';

export type { ApprovedExpenseSummary, BudgetRow };

interface Props {
  selectedYear: number;
  availableYears: number[];
  budgets: BudgetRow[];
  expenses: ApprovedExpenseSummary[];
  budgetsTableReady: boolean;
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
    rows.push({
      category: b.category,
      budgetRow: b,
      budgetAmount,
      spentAmount,
      remaining: budgetAmount - spentAmount,
      rate: budgetAmount > 0 ? Math.round((spentAmount / budgetAmount) * 1000) / 10 : 0,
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

  function runAction(fn: () => Promise<AccountingResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.ok) {
        onSuccess?.();
        router.refresh();
      }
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
    runAction(
      () => upsertBudgetAction(fd),
      () => {
        setNewCategory('');
        setNewAmount('');
        setNewNote('');
      },
    );
  }

  function handleDelete(id: string, category: string) {
    if (!window.confirm(`"${category}" 예산 항목을 삭제하시겠습니까?`)) return;
    runAction(() => deleteBudgetAction(id));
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
            onClick={() => runAction(() => seedYearBudgetsAction(selectedYear))}
            className="rounded-full border border-sol-forest bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-forest hover:bg-sol-recess disabled:opacity-50"
          >
            기본 8개 항목 생성
          </button>
          <button
            type="button"
            disabled={rows.length === 0}
            onClick={() => downloadSummaryCsv(selectedYear, rows)}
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
        <div>
          <h2 className="text-lg font-bold text-sol-deep">사업 카테고리별 예산·집행 현황</h2>
          <p className="mt-0.5 text-xs text-sol-muted">
            카테고리를 클릭하면 아래에서 해당 항목의 승인 완료 지출결의서 상세 내역을 확인할 수 있습니다.
          </p>
          <p className="mt-1 text-[11px] text-sol-muted md:hidden">
            ← 표를 좌우로 밀어 전체 열을 확인할 수 있습니다 →
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-sol-border">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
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
                    <td className="px-3.5 py-3">
                      <form
                        id={`budget-form-${r.category}`}
                        action={(fd) => runAction(() => upsertBudgetAction(fd))}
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
          className="flex flex-col gap-2 rounded-2xl border border-sol-border bg-sol-bg/70 p-4 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div className="w-full sm:min-w-[200px] sm:flex-1">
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
          <div className="w-full sm:w-auto">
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
              className={`mt-1 w-full bg-sol-surface font-mono sm:w-36 ${INPUT_CLS}`}
            />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="new-b-note" className="block text-xs font-semibold text-sol-muted">
              비고
            </label>
            <input
              id="new-b-note"
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="메모"
              className={`mt-1 w-full bg-sol-surface sm:w-40 ${INPUT_CLS}`}
            />
          </div>
          <button
            type="submit"
            disabled={isPending || !budgetsTableReady}
            className="w-full rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface hover:bg-sol-deep disabled:opacity-50 sm:w-auto"
          >
            + 항목 추가
          </button>
        </form>
      </section>

      {activeCategoryRow && (
        <AccountingExpenseDetail selectedYear={selectedYear} row={activeCategoryRow} />
      )}
    </div>
  );
}
