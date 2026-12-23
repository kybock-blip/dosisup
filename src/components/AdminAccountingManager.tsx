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
import { AccountingLedgerTab } from './intranet/AccountingLedgerTab';
import type { FinanceTransactionRow } from '@/lib/npo-erp';

export type { ApprovedExpenseSummary, BudgetRow };

interface Props {
  selectedYear: number;
  availableYears: number[];
  budgets: BudgetRow[];
  expenses: ApprovedExpenseSummary[];
  transactions: FinanceTransactionRow[];
  carryoverAmount: number;
  budgetsTableReady: boolean;
}

const INPUT_CLS =
  'min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:bg-white focus:outline-none';

export default function AdminAccountingManager({
  selectedYear,
  availableYears,
  budgets,
  expenses,
  transactions,
  carryoverAmount,
  budgetsTableReady,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'ledger' | 'budget'>('ledger');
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

  const syncedDocIds = new Set(transactions.map((t) => t.doc_id).filter(Boolean));
  const unsyncedExpenseCount = expenses.filter((ex) => !syncedDocIds.has(ex.id)).length;
  const budgetCategoryOptions = budgets.map((b) => b.category);

  return (
    <div className="space-y-6">
      {!budgetsTableReady && (
        <div
          role="status"
          className="no-print rounded-[4px] border border-[#7a4f0b]/30 bg-[#fbf6ec] p-4 text-[14px] leading-relaxed text-[#7a4f0b]"
        >
          <strong>초기 DB 마이그레이션 필요:</strong> Supabase SQL Editor에서{' '}
          <code>supabase/migrations/004_budgets.sql</code>을 실행하면 연도별 예산 편성 및 기본 8개 항목 시드가 생성됩니다.
        </div>
      )}

      {/* 회계연도 선택 + 탭 */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[#d8ddd9] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[14px] font-bold text-[#555e59]">회계연도:</span>
          {availableYears.map((y) => (
            <Link
              key={y}
              href={`/intranet/admin/accounting?year=${y}`}
              className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 py-2 font-mono text-[14px] font-semibold tabular-nums transition-colors ${
                y === selectedYear
                  ? 'bg-[#1b4d35] text-white'
                  : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
              }`}
            >
              {y}년
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="회계 관리 탭">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ledger'}
            onClick={() => {
              setActiveTab('ledger');
              setFeedback(null);
            }}
            className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[15px] transition-colors ${
              activeTab === 'ledger'
                ? 'bg-[#1b4d35] font-semibold text-white'
                : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
            }`}
          >
            수입·지출 출납부 · 결산
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'budget'}
            onClick={() => {
              setActiveTab('budget');
              setFeedback(null);
            }}
            className={`inline-flex min-h-[44px] items-center rounded-[6px] px-4 text-[15px] transition-colors ${
              activeTab === 'budget'
                ? 'bg-[#1b4d35] font-semibold text-white'
                : 'border border-[#d8ddd9] bg-white text-[#222222] hover:border-[#1b4d35]'
            }`}
          >
            예산 대비 집행 현황
          </button>
        </div>
      </div>

      {feedback && (
        <p
          role={feedback.ok ? 'status' : 'alert'}
          className={`no-print rounded-[4px] border px-4 py-3 text-[15px] ${
            feedback.ok
              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#143b28]'
              : 'border-[#9e2a2b]/30 bg-[#fbeaea] text-[#9e2a2b]'
          }`}
        >
          {feedback.message}
        </p>
      )}

      {activeTab === 'ledger' && (
        <AccountingLedgerTab
          selectedYear={selectedYear}
          transactions={transactions}
          unsyncedExpenseCount={unsyncedExpenseCount}
          carryoverAmount={carryoverAmount}
          budgetCategoryOptions={budgetCategoryOptions}
          isPending={isPending}
          runAction={runAction}
        />
      )}

      {activeTab === 'budget' && (
        <div className="no-print space-y-6">
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={isPending || !budgetsTableReady}
              onClick={() => runAction(() => seedYearBudgetsAction(selectedYear))}
              className="min-h-[44px] rounded-[6px] border border-[#1b4d35] bg-white px-4 py-2 text-[14px] font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0] disabled:opacity-50"
            >
              기본 8개 항목 생성
            </button>
            <button
              type="button"
              disabled={rows.length === 0}
              onClick={() => downloadSummaryCsv(selectedYear, rows)}
              className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-4 py-2 text-[14px] font-semibold text-[#222222] transition-colors hover:border-[#1b4d35] disabled:opacity-40"
            >
              집행 요약 CSV ↓
            </button>
          </div>

          {/* KPI 카드 4종 */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">{selectedYear}년 편성 예산</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {formatKRW(totalBudget)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#1b4d35]/30 bg-white p-5">
          <p className="text-[14px] font-semibold text-[#1b4d35]">승인 집행액 ({expenses.length}건)</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#1b4d35] tabular-nums">
            {formatKRW(totalSpent)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">예산 잔액</p>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              totalRemaining < 0 ? 'text-[#9e2a2b]' : 'text-[#222222]'
            }`}
          >
            {formatKRW(totalRemaining)}
          </p>
        </div>
        <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-5">
          <p className="text-[14px] font-semibold text-[#555e59]">전체 집행률</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#222222] tabular-nums">
            {totalRate}%
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-[4px] bg-[#ecefed]">
            <div
              className={`h-full transition-all ${
                totalRate > 100 ? 'bg-[#9e2a2b]' : 'bg-[#1b4d35]'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, totalRate))}%` }}
            />
          </div>
        </div>
      </section>

      {/* 카테고리별 예산 · 집행 표 */}
      <section className="space-y-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8">
        <div>
          <h2 className="text-lg font-bold text-[#222222]">사업 카테고리별 예산·집행 현황</h2>
          <p className="mt-1 text-[14px] text-[#555e59]">
            카테고리를 클릭하면 아래에서 해당 항목의 승인 완료 지출결의서 상세 내역을 확인할 수 있습니다.
          </p>
          <p className="mt-1 text-[13px] text-[#555e59] md:hidden">
            ← 표를 좌우로 밀어 전체 열을 확인할 수 있습니다 →
          </p>
        </div>

        <div className="overflow-x-auto rounded-[4px] border border-[#d8ddd9]">
          <table className="w-full min-w-[760px] border-collapse border-t-2 border-[#222222] text-left text-[14px]">
            <thead className="border-b border-[#d8ddd9] bg-[#ecefed] text-[#222222]">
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
            <tbody className="divide-y divide-[#d8ddd9]">
              {rows.map((r) => {
                const isActive = activeCategoryRow?.category === r.category;
                return (
                  <tr
                    key={r.category}
                    className={isActive ? 'bg-[#edf4f0]/60' : 'hover:bg-[#f6f7f6]'}
                  >
                    <td className="px-3.5 py-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(r.category)}
                        className="min-h-[44px] text-left font-bold text-[#222222] underline-offset-4 hover:text-[#1b4d35] hover:underline"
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
                          className={`w-36 text-right font-mono tabular-nums ${INPUT_CLS}`}
                        />
                      </form>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono font-semibold text-[#1b4d35] tabular-nums">
                      {formatKRW(r.spentAmount)}
                    </td>
                    <td
                      className={`whitespace-nowrap px-3.5 py-3 text-right font-mono font-semibold tabular-nums ${
                        r.remaining < 0 ? 'text-[#9e2a2b]' : 'text-[#222222]'
                      }`}
                    >
                      {formatKRW(r.remaining)}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono text-[#555e59] tabular-nums">
                      {r.budgetAmount > 0 ? `${r.rate}%` : '-'}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-3 text-right font-mono tabular-nums">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory(r.category)}
                        className="min-h-[44px] rounded-[6px] border border-[#d8ddd9] bg-[#f6f7f6] px-3 py-1 font-semibold text-[#1b4d35] transition-colors hover:bg-[#edf4f0]"
                      >
                        {r.docs.length}건
                      </button>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          form={`budget-form-${r.category}`}
                          name="note"
                          aria-label={`${r.category} 비고`}
                          defaultValue={r.budgetRow?.note ?? ''}
                          placeholder="비고"
                          className={`w-32 ${INPUT_CLS}`}
                        />
                        <button
                          form={`budget-form-${r.category}`}
                          type="submit"
                          disabled={isPending || !budgetsTableReady}
                          className="min-h-[44px] shrink-0 rounded-[6px] bg-[#1b4d35] px-4 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50"
                        >
                          저장
                        </button>
                        {r.budgetRow && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleDelete(r.budgetRow!.id, r.category)}
                            className="min-h-[44px] shrink-0 rounded-[6px] px-2 text-[14px] font-semibold text-[#9e2a2b] hover:underline disabled:opacity-50"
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
          className="flex flex-col gap-3 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-4 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div className="w-full sm:min-w-[200px] sm:flex-1">
            <label htmlFor="new-b-cat" className="block text-[14px] font-semibold text-[#222222]">
              새 사업·예산 항목 추가
            </label>
            <input
              id="new-b-cat"
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="예: 특별 위탁사업비"
              className={`mt-1.5 w-full bg-white ${INPUT_CLS}`}
            />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="new-b-amt" className="block text-[14px] font-semibold text-[#222222]">
              예산액 (원)
            </label>
            <input
              id="new-b-amt"
              type="number"
              min={0}
              value={newAmount}
              onChange={(e) => setNewAmount(e.target.value)}
              placeholder="0"
              className={`mt-1.5 w-full bg-white font-mono sm:w-40 ${INPUT_CLS}`}
            />
          </div>
          <div className="w-full sm:w-auto">
            <label htmlFor="new-b-note" className="block text-[14px] font-semibold text-[#222222]">
              비고
            </label>
            <input
              id="new-b-note"
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="메모"
              className={`mt-1.5 w-full bg-white sm:w-44 ${INPUT_CLS}`}
            />
          </div>
          <button
            type="submit"
            disabled={isPending || !budgetsTableReady}
            className="min-h-[44px] w-full rounded-[6px] bg-[#1b4d35] px-5 py-2 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28] disabled:opacity-50 sm:w-auto"
          >
            + 항목 추가
          </button>
        </form>
      </section>

      {activeCategoryRow && (
        <AccountingExpenseDetail selectedYear={selectedYear} row={activeCategoryRow} />
      )}
        </div>
      )}
    </div>
  );
}
