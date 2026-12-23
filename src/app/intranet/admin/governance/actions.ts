'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { fetchUserEmailMap } from '@/lib/supabase-server';
import type { FeeStatus } from '@/lib/events-members';
import type {
  BylawType,
  MeetingType,
  OfficerStatus,
  RegistryGrade,
  RegistryStatus,
} from '@/lib/npo-erp';

export type GovernanceResult = { ok: boolean; message: string };

const PATH = '/intranet/admin/governance';
const VALID_GRADES: RegistryGrade[] = ['regular', 'associate', 'sponsor', 'honorary'];
const VALID_FEES: FeeStatus[] = ['paid', 'unpaid', 'exempt'];
const VALID_REG_STATUS: RegistryStatus[] = ['active', 'withdrawn'];
const VALID_OFFICER_STATUS: OfficerStatus[] = ['active', 'retired'];
const VALID_MEETING_TYPES: MeetingType[] = ['general_assembly', 'board', 'committee'];
const VALID_BYLAW_TYPES: BylawType[] = ['articles', 'regulation'];

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? '').trim();
}

function nullableDate(fd: FormData, key: string): string | null {
  const v = str(fd, key);
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;
}

function safeInt(fd: FormData, key: string, fallback = 0): number {
  const n = Number(fd.get(key));
  return Number.isFinite(n) ? Math.max(0, Math.round(n)) : fallback;
}

export async function upsertRegistryMemberAction(formData: FormData): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const id = str(formData, 'id');
  const name = str(formData, 'name');
  if (!name) return { ok: false, message: '성명을 입력해 주세요.' };

  const rawGrade = str(formData, 'member_grade') as RegistryGrade;
  const rawFee = str(formData, 'fee_status') as FeeStatus;
  const rawStatus = str(formData, 'status') as RegistryStatus;

  const payload = {
    name,
    member_grade: VALID_GRADES.includes(rawGrade) ? rawGrade : 'regular',
    division: str(formData, 'division'),
    specialty: str(formData, 'specialty'),
    phone: str(formData, 'phone'),
    email: str(formData, 'email'),
    region: str(formData, 'region'),
    joined_at: nullableDate(formData, 'joined_at') ?? new Date().toISOString().slice(0, 10),
    left_at: nullableDate(formData, 'left_at'),
    status: VALID_REG_STATUS.includes(rawStatus) ? rawStatus : 'active',
    fee_status: VALID_FEES.includes(rawFee) ? rawFee : 'unpaid',
    note: str(formData, 'note'),
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await me.supabase.from('member_registry').update(payload).eq('id', id)
    : await me.supabase.from('member_registry').insert(payload);

  if (error) return { ok: false, message: `저장 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: id ? '회원명부 정보를 수정했습니다.' : '회원명부에 등록했습니다.' };
}

export async function syncOnlineMembersToRegistryAction(): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const [{ data: profiles, error: pErr }, emailMap] = await Promise.all([
    me.supabase
      .from('profiles')
      .select('id, name, member_grade, division, specialty, phone, fee_status, approved_at, created_at')
      .neq('member_grade', 'pending'),
    fetchUserEmailMap(500),
  ]);

  if (pErr) return { ok: false, message: `온라인 회원 조회 실패: ${pErr.message}` };
  if (!profiles || profiles.length === 0) {
    return { ok: true, message: '동기화할 승인 완료 온라인 회원이 없습니다.' };
  }

  const nowIso = new Date().toISOString();
  const rows = profiles.map((p) => {
    const rawGrade = p.member_grade as RegistryGrade;
    const rawFee = p.fee_status as FeeStatus;
    const joinedIso = (p.approved_at || p.created_at || nowIso).slice(0, 10);
    return {
      profile_id: p.id,
      name: p.name || emailMap.get(p.id) || '이름없음',
      member_grade: VALID_GRADES.includes(rawGrade) ? rawGrade : 'regular',
      division: p.division ?? '',
      specialty: p.specialty ?? '',
      phone: p.phone ?? '',
      email: emailMap.get(p.id) ?? '',
      joined_at: joinedIso,
      status: 'active' as const,
      fee_status: VALID_FEES.includes(rawFee) ? rawFee : 'unpaid',
      updated_at: nowIso,
    };
  });

  const { error: uErr } = await me.supabase
    .from('member_registry')
    .upsert(rows, { onConflict: 'profile_id' });

  if (uErr) return { ok: false, message: `동기화 실패: ${uErr.message}` };
  revalidatePath(PATH);
  return { ok: true, message: `온라인 승인 회원 ${rows.length}명을 통합 회원명부에 동기화했습니다.` };
}

export async function deleteRegistryMemberAction(id: string): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };
  const { error } = await me.supabase.from('member_registry').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: '회원명부에서 삭제했습니다.' };
}

export async function upsertOfficerAction(formData: FormData): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const id = str(formData, 'id');
  const role_title = str(formData, 'role_title');
  const name = str(formData, 'name');
  if (!role_title || !name) return { ok: false, message: '직위와 성명을 모두 입력해 주세요.' };

  const rawStatus = str(formData, 'status') as OfficerStatus;
  const payload = {
    role_title,
    name,
    phone: str(formData, 'phone'),
    email: str(formData, 'email'),
    term_start: nullableDate(formData, 'term_start'),
    term_end: nullableDate(formData, 'term_end'),
    appointed_meeting: str(formData, 'appointed_meeting'),
    status: VALID_OFFICER_STATUS.includes(rawStatus) ? rawStatus : 'active',
    drive_url: str(formData, 'drive_url'),
    note: str(formData, 'note'),
    sort_order: safeInt(formData, 'sort_order', 10),
  };

  const { error } = id
    ? await me.supabase.from('org_officers').update(payload).eq('id', id)
    : await me.supabase.from('org_officers').insert(payload);

  if (error) return { ok: false, message: `저장 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: id ? '임원 정보를 수정했습니다.' : '임원을 등록했습니다.' };
}

export async function deleteOfficerAction(id: string): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };
  const { error } = await me.supabase.from('org_officers').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: '임원 정보를 삭제했습니다.' };
}

export async function upsertMeetingAction(formData: FormData): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const id = str(formData, 'id');
  const title = str(formData, 'title');
  const meeting_date = nullableDate(formData, 'meeting_date');
  if (!title || !meeting_date) return { ok: false, message: '회의명과 개최일을 입력해 주세요.' };

  const rawType = str(formData, 'meeting_type') as MeetingType;
  const payload = {
    meeting_type: VALID_MEETING_TYPES.includes(rawType) ? rawType : 'board',
    session_no: str(formData, 'session_no'),
    title,
    meeting_date,
    location: str(formData, 'location'),
    total_members: safeInt(formData, 'total_members', 0),
    attended_members: safeInt(formData, 'attended_members', 0),
    summary: str(formData, 'summary'),
    resolutions: str(formData, 'resolutions'),
    drive_url: str(formData, 'drive_url'),
  };

  const { error } = id
    ? await me.supabase.from('meeting_minutes').update(payload).eq('id', id)
    : await me.supabase.from('meeting_minutes').insert({ ...payload, created_by: me.userId });

  if (error) return { ok: false, message: `저장 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: id ? '회의록을 수정했습니다.' : '회의록을 등록했습니다.' };
}

export async function deleteMeetingAction(id: string): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };
  const { error } = await me.supabase.from('meeting_minutes').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: '회의록을 삭제했습니다.' };
}

export async function upsertBylawAction(formData: FormData): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const id = str(formData, 'id');
  const title = str(formData, 'title');
  const enacted_date = nullableDate(formData, 'enacted_date');
  if (!title || !enacted_date) return { ok: false, message: '문서명과 제·개정일을 입력해 주세요.' };

  const rawType = str(formData, 'doc_type') as BylawType;
  const payload = {
    doc_type: VALID_BYLAW_TYPES.includes(rawType) ? rawType : 'articles',
    title,
    version_label: str(formData, 'version_label'),
    enacted_date,
    approved_by_authority_date: nullableDate(formData, 'approved_by_authority_date'),
    summary: str(formData, 'summary'),
    is_current: formData.get('is_current') === 'true',
    drive_url: str(formData, 'drive_url'),
  };

  const { error } = id
    ? await me.supabase.from('org_bylaws').update(payload).eq('id', id)
    : await me.supabase.from('org_bylaws').insert(payload);

  if (error) return { ok: false, message: `저장 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: id ? '정관·규정 이력을 수정했습니다.' : '정관·규정을 등록했습니다.' };
}

export async function deleteBylawAction(id: string): Promise<GovernanceResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };
  const { error } = await me.supabase.from('org_bylaws').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };
  revalidatePath(PATH);
  return { ok: true, message: '정관·규정 이력을 삭제했습니다.' };
}
