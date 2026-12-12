'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, createClient } from '@/lib/supabase-server';
import { BUDGET_CATEGORIES } from '@/lib/types';

export type AccountingResult = { ok: boolean; message: string };

async function requireAdmin(): Promise<{ userId: string } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return me?.role === 'admin' ? { userId: user.id } : null;
}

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

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('budgets').upsert(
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

  const client = createAdminClient() ?? (await createClient());
  const rows = BUDGET_CATEGORIES.map((category, idx) => ({
    fiscal_year: fiscalYear,
    category,
    budget_amount: 0,
    note: '',
    sort_order: idx + 1,
    updated_at: new Date().toISOString(),
    updated_by: me.userId,
  }));

  const { error } = await client
    .from('budgets')
    .upsert(rows, { onConflict: 'fiscal_year,category', ignoreDuplicates: true });

  if (error) {
    return { ok: false, message: `기본 항목 생성 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: `${fiscalYear}년도 기본 사업 항목(8종)을 생성했습니다.` };
}

export async function deleteBudgetAction(id: string): Promise<AccountingResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }
  if (!id) return { ok: false, message: '대상 예산 ID가 없습니다.' };

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client.from('budgets').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };

  revalidatePath('/intranet/admin/accounting');
  return { ok: true, message: '예산 항목을 삭제했습니다.' };
}
