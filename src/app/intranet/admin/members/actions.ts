'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, createClient } from '@/lib/supabase-server';
import type { FeeStatus, MemberGrade } from '@/lib/events-members';

export type MemberDirResult = { ok: boolean; message: string };

async function requireAdmin(): Promise<{ userId: string } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  return me?.role === 'admin' ? { userId: user.id } : null;
}

export async function updateDirectoryMemberAction(formData: FormData): Promise<MemberDirResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const id = String(formData.get('id') ?? '').trim();
  const rawGrade = String(formData.get('member_grade') ?? 'pending');
  const member_grade: MemberGrade =
    rawGrade === 'regular' ||
    rawGrade === 'associate' ||
    rawGrade === 'sponsor' ||
    rawGrade === 'honorary'
      ? rawGrade
      : 'pending';

  const division = String(formData.get('division') ?? '').trim();
  const specialty = String(formData.get('specialty') ?? '').trim();
  const rawFee = String(formData.get('fee_status') ?? 'unpaid');
  const fee_status: FeeStatus =
    rawFee === 'paid' || rawFee === 'exempt' ? rawFee : 'unpaid';
  const is_staff = formData.get('is_staff') === 'on' || formData.get('is_staff') === 'true';

  if (!id) return { ok: false, message: '대상 회원 ID가 없습니다.' };

  const client = createAdminClient() ?? (await createClient());
  const updateData: Record<string, unknown> = {
    member_grade,
    division,
    specialty,
    fee_status,
    is_staff,
  };
  if (member_grade !== 'pending') {
    updateData.approved_at = new Date().toISOString();
  }

  const { error } = await client.from('profiles').update(updateData).eq('id', id);
  if (error) {
    if (error.message.includes('member_grade') || error.message.includes('is_staff')) {
      return {
        ok: false,
        message: 'DB에 회원 확장 컬럼이 없습니다. supabase/migrations/003_events_members.sql을 먼저 실행하세요.',
      };
    }
    return { ok: false, message: `저장 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/members');
  revalidatePath('/mypage');
  return { ok: true, message: '회원 등급·분과 정보를 저장했습니다.' };
}

export async function approvePendingMemberAction(
  id: string,
  grade: MemberGrade = 'regular'
): Promise<MemberDirResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const client = createAdminClient() ?? (await createClient());
  const { error } = await client
    .from('profiles')
    .update({
      member_grade: grade,
      approved_at: new Date().toISOString(),
    })
    .eq('id', id);

  if (error) return { ok: false, message: `승인 처리 실패: ${error.message}` };

  revalidatePath('/intranet/admin/members');
  revalidatePath('/mypage');
  return { ok: true, message: '회원 가입을 승인했습니다.' };
}
