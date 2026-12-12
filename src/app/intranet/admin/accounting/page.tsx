import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import AdminAccountingManager, {
  type ApprovedExpenseSummary,
  type BudgetRow,
} from '@/components/AdminAccountingManager';
import type { ExpenseItem } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminAccountingPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>;
}) {
  const { year: rawYear } = await searchParams;
  const parsedYear = Number(rawYear);
  const currentYear = new Date().getFullYear();
  const selectedYear =
    Number.isInteger(parsedYear) && parsedYear >= 2020 && parsedYear <= 2100
      ? parsedYear
      : currentYear;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [{ data: budgetRows, error: budgetErr }, { data: yearRows }, { data: expenseRows }] =
    await Promise.all([
      supabase
        .from('budgets')
        .select('id, fiscal_year, category, budget_amount, note, sort_order')
        .eq('fiscal_year', selectedYear)
        .order('sort_order', { ascending: true })
        .order('category', { ascending: true }),
      supabase.from('budgets').select('fiscal_year'),
      supabase
        .from('documents')
        .select(
          '*, author:profiles!documents_author_id_fkey(name, position)'
        )
        .eq('type', 'expense')
        .eq('status', 'approved')
        .order('created_at', { ascending: false }),
    ]);

  const budgetsTableReady = !budgetErr;
  const budgets = (budgetRows ?? []) as BudgetRow[];

  const yearSet = new Set<number>([2026, 2027, 2028, currentYear, selectedYear]);
  for (const r of yearRows ?? []) {
    if (typeof r.fiscal_year === 'number') yearSet.add(r.fiscal_year);
  }

  const expenses: ApprovedExpenseSummary[] = [];
  for (const doc of expenseRows ?? []) {
    const payload = (doc.payload ?? {}) as Record<string, unknown>;
    const payDateStr = typeof payload.payDate === 'string' ? payload.payDate.trim() : '';
    const dateRef = /^\d{4}/.test(payDateStr) ? payDateStr : String(doc.created_at ?? '');
    const docYear = Number(dateRef.slice(0, 4));
    if (Number.isInteger(docYear) && docYear >= 2020 && docYear <= 2100) {
      yearSet.add(docYear);
    }
    if (docYear !== selectedYear) continue;

    let amount = Number(payload.totalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      const items = Array.isArray(payload.items) ? (payload.items as ExpenseItem[]) : [];
      amount = items.reduce((s, it) => s + (Number(it.amount) || 0), 0);
    }

    const rawCat =
      (typeof doc.budget_category === 'string' && doc.budget_category.trim()) ||
      (typeof payload.budgetCategory === 'string' && payload.budgetCategory.trim()) ||
      '미분류';

    const authorObj = doc.author as { name?: string; position?: string } | null;

    expenses.push({
      id: doc.id,
      doc_no: doc.doc_no,
      title: doc.title,
      category: rawCat,
      amount,
      payee: String(payload.payee ?? ''),
      payDate: payDateStr || String(doc.created_at ?? '').slice(0, 10),
      authorName: authorObj?.name
        ? `${authorObj.name}${authorObj.position ? ` (${authorObj.position})` : ''}`
        : '-',
    });
  }

  const availableYears = Array.from(yearSet).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            ACCOUNTING &amp; BUDGET EXECUTION
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">법인 회계 · 사업비 집행 요약</h1>
          <p className="mt-1 text-xs text-sol-muted">
            연도별 사업 예산 편성과 전자결재에서 최종 승인된 지출결의서 집행 현황을 실시간으로 집계합니다.
          </p>
        </div>
        <Link
          href="/intranet/admin"
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
        >
          ← 관리자 홈으로
        </Link>
      </div>

      <AdminAccountingManager
        selectedYear={selectedYear}
        availableYears={availableYears}
        budgets={budgets}
        expenses={expenses}
        budgetsTableReady={budgetsTableReady}
      />
    </div>
  );
}
