'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient, createClient } from '@/lib/supabase-server';

export type ActionResult = { ok: boolean; message: string };

async function requireAdmin(): Promise<{ userId: string } | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: me } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  return me?.role === 'admin' ? { userId: user.id } : null;
}

export async function createMemberAction(formData: FormData): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const admin = createAdminClient();
  if (!admin) {
    return { ok: false, message: 'SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않았습니다.' };
  }

  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const position = String(formData.get('position') ?? '').trim() || '담당자';
  const role = formData.get('role') === 'admin' ? 'admin' : 'member';

  if (!email) return { ok: false, message: '이메일을 입력해주세요.' };
  if (!name) return { ok: false, message: '이름을 입력해주세요.' };
  if (password.length < 6) return { ok: false, message: '비밀번호는 6자 이상이어야 합니다.' };

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, position, is_staff: true },
  });

  if (error || !data.user) {
    return { ok: false, message: `계정 생성 실패: ${error?.message ?? '알 수 없는 오류'}` };
  }

  let { error: profileErr } = await admin
    .from('profiles')
    .update({
      name,
      position,
      role,
      is_staff: true,
      member_grade: 'regular',
      approved_at: new Date().toISOString(),
    })
    .eq('id', data.user.id);

  if (profileErr && profileErr.message.includes('is_staff')) {
    const fallbackRes = await admin
      .from('profiles')
      .update({ name, position, role })
      .eq('id', data.user.id);
    profileErr = fallbackRes.error;
  }

  if (profileErr) {
    return { ok: false, message: `프로필 동기화 실패: ${profileErr.message}` };
  }

  revalidatePath('/intranet/admin');
  revalidatePath('/intranet/new');
  return { ok: true, message: `${name} (${email}) 계정이 생성되었습니다.` };
}

export async function updateMemberAction(formData: FormData): Promise<ActionResult> {
  if (!(await requireAdmin())) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const id = String(formData.get('id') ?? '');
  const name = String(formData.get('name') ?? '').trim();
  const position = String(formData.get('position') ?? '').trim() || '담당자';
  const role = formData.get('role') === 'admin' ? 'admin' : 'member';

  if (!id) return { ok: false, message: '대상 임직원 ID가 없습니다.' };
  if (!name) return { ok: false, message: '이름을 입력해주세요.' };

  const sb = await createClient();
  const { error } = await sb
    .from('profiles')
    .update({ name, position, role })
    .eq('id', id);

  if (error) {
    return { ok: false, message: `저장 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin');
  revalidatePath('/intranet/new');
  return { ok: true, message: '임직원 정보를 저장했습니다.' };
}

export async function deleteMemberAction(targetId: string): Promise<ActionResult> {
  const me = await requireAdmin();
  if (!me) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  if (targetId === me.userId) {
    return { ok: false, message: '현재 로그인한 본인 계정은 삭제할 수 없습니다.' };
  }

  const admin = createAdminClient();
  if (!admin) {
    return { ok: false, message: 'SUPABASE_SERVICE_ROLE_KEY 환경변수가 설정되지 않았습니다.' };
  }

  const [{ count: docCount }, { count: lineCount }] = await Promise.all([
    admin.from('documents').select('id', { count: 'exact', head: true }).eq('author_id', targetId),
    admin.from('approval_lines').select('id', { count: 'exact', head: true }).eq('approver_id', targetId),
  ]);

  if ((docCount ?? 0) > 0 || (lineCount ?? 0) > 0) {
    return {
      ok: false,
      message: '해당 임직원이 기안하거나 결재선에 포함된 문서가 있어 삭제할 수 없습니다. (결재 이력 보존)',
    };
  }

  const { error } = await admin.auth.admin.deleteUser(targetId);
  if (error) {
    return { ok: false, message: `계정 삭제 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin');
  revalidatePath('/intranet/new');
  return { ok: true, message: '계정을 삭제했습니다.' };
}
