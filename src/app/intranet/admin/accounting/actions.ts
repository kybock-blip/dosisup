'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { BUDGET_CATEGORIES, type ExpenseItem } from '@/lib/types';
import type { FinanceTxType, FundSource } from '@/lib/npo-erp';

export type AccountingResult = { ok: boolean; message: string };

const VALID_TX_TYPES: FinanceTxType[] = ['income', 'expense'];
const VALID_FUND_SOURCES: FundSource[] = [
  'dues',
  'donation_general',
  'donation_designated',
  'subsidy',
  'business',
  'other',
];

export async function upsertBudgetAction(formData: FormData): Promise<AccountingResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const fiscal_year = Number(formData.get('fiscal_year'));
  const category = String(formData.get('category') ?? '').trim();
  const rawAmount = String(formData.get('budget_amount') ?? '0').replace(/,/g, '');
  const budget_amount = Math.max(0, Math.round(Number(rawAmount) || 0));
  const note = String(formData.get('note') ?? '').trim();
  const sort_order = Number(formData.get('sort_order') ?? 99) || 99;

  if (!Number.isInteger(fiscal_year) || fiscal_year < 2020 || fiscal_year > 2100) {
    return { ok: false, message: '올바른 회계연도(2020~2100)를 입력하세요.' };
  }
  if (!category) {
    return { ok: false, message: '사업 카테고리 이름을 입력하세요.' };
  }

  const { error } = await me.supabase.from('budgets').upsert(
    {
      fiscal_year,
      category,
      budget_amount,
      note,
      sort_order,
      updated_at: new Date().toISOString(),
      updated_by: me.userId,
    },
    { onConflict: 'fiscal_year,category' }
  );

  if (error) {
    if (error.message.includes('budgets')) {
      return {
        ok: false,
        message: 'DB에 budgets 테이블이 없습니다. supabase/migrations/004_budgets.sql을 먼저 실행하세요.',
      };
    }
    return { ok: false, message: `예산 저장 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: `"${category}" 예산을 저장했습니다.` };
}

export async function seedYearBudgetsAction(fiscalYear: number): Promise<AccountingResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  if (!Number.isInteger(fiscalYear) || fiscalYear < 2020 || fiscalYear > 2100) {
    return { ok: false, message: '올바른 회계연도를 선택하세요.' };
  }

  const rows = BUDGET_CATEGORIES.map((category, idx) => ({
    fiscal_year: fiscalYear,
    category,
    budget_amount: 0,
    note: '',
    sort_order: idx + 1,
    updated_at: new Date().toISOString(),
    updated_by: me.userId,
  }));

  const { error } = await me.supabase
    .from('budgets')
    .upsert(rows, { onConflict: 'fiscal_year,category', ignoreDuplicates: true });

  if (error) {
    return { ok: false, message: `기본 항목 생성 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: `${fiscalYear}년도 기본 사업 항목(8종)을 생성했습니다.` };
}

export async function deleteBudgetAction(id: string): Promise<AccountingResult> {
  const me = await requireAdmin();
  if (!me) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }
  if (!id) return { ok: false, message: '대상 예산 ID가 없습니다.' };

  const { error } = await me.supabase.from('budgets').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };

  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: '예산 항목을 삭제했습니다.' };
}

export async function upsertFinanceTxAction(formData: FormData): Promise<AccountingResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const id = String(formData.get('id') ?? '').trim();
  const tx_date = String(formData.get('tx_date') ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tx_date)) {
    return { ok: false, message: '거래일자(YYYY-MM-DD)를 정확히 입력해 주세요.' };
  }
  const fiscal_year = Number(tx_date.slice(0, 4));

  const rawType = String(formData.get('tx_type') ?? 'income') as FinanceTxType;
  const rawFund = String(formData.get('fund_source') ?? 'dues') as FundSource;
  const rawAmt = String(formData.get('amount') ?? '0').replace(/,/g, '');
  const amount = Math.round(Number(rawAmt));
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, message: '금액은 1원 이상의 정수로 입력해 주세요.' };
  }

  const payload = {
    fiscal_year,
    tx_date,
    tx_type: VALID_TX_TYPES.includes(rawType) ? rawType : 'income',
    fund_source: VALID_FUND_SOURCES.includes(rawFund) ? rawFund : 'other',
    budget_category: String(formData.get('budget_category') ?? '').trim(),
    counterparty: String(formData.get('counterparty') ?? '').trim(),
    description: String(formData.get('description') ?? '').trim(),
    amount,
    drive_url: String(formData.get('drive_url') ?? '').trim(),
    note: String(formData.get('note') ?? '').trim(),
  };

  const { error } = id
    ? await me.supabase.from('finance_transactions').update(payload).eq('id', id)
    : await me.supabase.from('finance_transactions').insert({ ...payload, created_by: me.userId });

  if (error) return { ok: false, message: `출납 전표 저장 실패: ${error.message}` };
  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: id ? '전표를 수정했습니다.' : '출납 전표를 등록했습니다.' };
}

export async function syncApprovedExpensesToLedgerAction(
  fiscalYear: number
): Promise<AccountingResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  if (!Number.isInteger(fiscalYear) || fiscalYear < 2020 || fiscalYear > 2100) {
    return { ok: false, message: '올바른 회계연도를 선택하세요.' };
  }

  const [{ data: docs, error: dErr }, { data: existing, error: eErr }] = await Promise.all([
    me.supabase
      .from('documents')
      .select('id, doc_no, title, budget_category, payload, created_at')
      .eq('type', 'expense')
      .eq('status', 'approved'),
    me.supabase
      .from('finance_transactions')
      .select('doc_id')
      .not('doc_id', 'is', null),
  ]);

  if (dErr) return { ok: false, message: `지출결의서 조회 실패: ${dErr.message}` };
  if (eErr) return { ok: false, message: `출납부 조회 실패: ${eErr.message}` };

  const syncedDocIds = new Set((existing ?? []).map((r) => r.doc_id).filter(Boolean));
  const toInsert: Array<{
    fiscal_year: number;
    tx_date: string;
    tx_type: 'expense';
    fund_source: 'other';
    budget_category: string;
    counterparty: string;
    description: string;
    amount: number;
    doc_id: string;
    created_by: string;
  }> = [];

  for (const doc of docs ?? []) {
    if (syncedDocIds.has(doc.id)) continue;
    const payload = (doc.payload ?? {}) as Record<string, unknown>;
    const payDateStr = typeof payload.payDate === 'string' ? payload.payDate.trim() : '';
    const dateRef = /^\d{4}-\d{2}-\d{2}/.test(payDateStr)
      ? payDateStr.slice(0, 10)
      : String(doc.created_at ?? '').slice(0, 10);
    if (Number(dateRef.slice(0, 4)) !== fiscalYear) continue;

    let amount = Number(payload.totalAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      const items = Array.isArray(payload.items) ? (payload.items as ExpenseItem[]) : [];
      amount = items.reduce((s, it) => s + (Number(it.amount) || 0), 0);
    }
    amount = Math.round(amount);
    if (!Number.isFinite(amount) || amount <= 0) continue;

    const category =
      (typeof doc.budget_category === 'string' && doc.budget_category.trim()) ||
      (typeof payload.budgetCategory === 'string' && payload.budgetCategory.trim()) ||
      '미분류';

    toInsert.push({
      fiscal_year: fiscalYear,
      tx_date: dateRef,
      tx_type: 'expense',
      fund_source: 'other',
      budget_category: category,
      counterparty: String(payload.payee ?? '').trim(),
      description: `[${doc.doc_no}] ${doc.title}`,
      amount,
      doc_id: doc.id,
      created_by: me.userId,
    });
  }

  if (toInsert.length === 0) {
    return { ok: true, message: `${fiscalYear}년도 신규 이관 대상 지출결의서가 없습니다.` };
  }

  const { error: iErr } = await me.supabase.from('finance_transactions').insert(toInsert);
  if (iErr) return { ok: false, message: `이관 실패: ${iErr.message}` };

  revalidatePath('/intranet/admin/accounting');
  return {
    ok: true,
    message: `${fiscalYear}년도 승인 지출결의서 ${toInsert.length}건을 출납부에 이관했습니다.`,
  };
}

export async function deleteFinanceTxAction(id: string): Promise<AccountingResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };
  if (!id) return { ok: false, message: '삭제할 전표 ID가 없습니다.' };

  const { error } = await me.supabase.from('finance_transactions').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };

  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: '출납 전표를 삭제했습니다.' };
}
