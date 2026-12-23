'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import type { ActivityType } from '@/lib/npo-erp';

export type ActivityActionResult = { ok: boolean; message: string };

const VALID_TYPES = new Set<ActivityType>([
  'education',
  'campaign',
  'research',
  'volunteer',
  'cooperation',
]);

function str(fd: FormData, key: string): string {
  return String(fd.get(key) ?? '').trim();
}

function parsePhotoUrls(raw: string): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
      .slice(0, 3);
  } catch {
    return [];
  }
}

export async function upsertActivityAction(formData: FormData): Promise<ActivityActionResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const id = str(formData, 'id');
  const rawType = str(formData, 'activity_type') as ActivityType;
  const activity_type: ActivityType = VALID_TYPES.has(rawType) ? rawType : 'education';
  const title = str(formData, 'title');
  const start_date = str(formData, 'start_date');
  const rawEnd = str(formData, 'end_date') || start_date;

  if (!title) return { ok: false, message: '사업·활동명을 입력해 주세요.' };
  if (!start_date) return { ok: false, message: '시작일을 입력해 주세요.' };

  const end_date = rawEnd < start_date ? start_date : rawEnd;
  const rawCount = Number.parseInt(str(formData, 'participant_count') || '0', 10);
  const participant_count = Number.isFinite(rawCount) && rawCount >= 0 ? rawCount : 0;

  const payload = {
    activity_type,
    title,
    start_date,
    end_date,
    location: str(formData, 'location'),
    target_group: str(formData, 'target_group'),
    is_public_benefit: str(formData, 'is_public_benefit') !== 'false',
    participant_count,
    summary: str(formData, 'summary'),
    outcomes: str(formData, 'outcomes'),
    event_id: str(formData, 'event_id') || null,
    photo_urls: parsePhotoUrls(str(formData, 'photo_urls')),
    drive_url: str(formData, 'drive_url'),
    press_url: str(formData, 'press_url'),
    updated_at: new Date().toISOString(),
  };

  const { error } = id
    ? await me.supabase.from('public_activities').update(payload).eq('id', id)
    : await me.supabase
        .from('public_activities')
        .insert({ ...payload, created_by: me.userId });

  if (error) {
    return { ok: false, message: `저장 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/activities');
  return { ok: true, message: id ? '공익활동 실적을 수정했습니다.' : '공익활동 실적을 등록했습니다.' };
}

export async function importFromEventAction(eventId: string): Promise<ActivityActionResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };
  if (!eventId) return { ok: false, message: '불러올 행사를 선택해 주세요.' };

  const { data: existing } = await me.supabase
    .from('public_activities')
    .select('id')
    .eq('event_id', eventId)
    .maybeSingle();

  if (existing) {
    return { ok: false, message: '이미 공익활동 실적으로 등록된 행사입니다.' };
  }

  const [{ data: ev, error: evErr }, { count }] = await Promise.all([
    me.supabase
      .from('events')
      .select('id, title, summary, apply_start, apply_end, location, poster_url')
      .eq('id', eventId)
      .single(),
    me.supabase
      .from('event_registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .in('status', ['applied', 'confirmed']),
  ]);

  if (evErr || !ev) {
    return { ok: false, message: `행사 조회 실패: ${evErr?.message ?? '행을 찾을 수 없습니다.'}` };
  }

  const { error } = await me.supabase.from('public_activities').insert({
    activity_type: 'education',
    title: ev.title,
    start_date: ev.apply_start,
    end_date: ev.apply_end && ev.apply_end >= ev.apply_start ? ev.apply_end : ev.apply_start,
    location: ev.location ?? '',
    target_group: '시민·회원',
    is_public_benefit: true,
    participant_count: count ?? 0,
    summary: ev.summary || ev.title,
    outcomes: '',
    event_id: ev.id,
    photo_urls: ev.poster_url ? [ev.poster_url] : [],
    drive_url: '',
    press_url: '',
    created_by: me.userId,
  });

  if (error) {
    return { ok: false, message: `행사 불러오기 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/activities');
  return {
    ok: true,
    message: `"${ev.title}" 행사를 공익활동 실적으로 가져왔습니다. (신청·확정 ${count ?? 0}명 반영)`,
  };
}

export async function deleteActivityAction(id: string): Promise<ActivityActionResult> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: '관리자 권한이 필요합니다.' };

  const { error } = await me.supabase.from('public_activities').delete().eq('id', id);
  if (error) {
    return { ok: false, message: `삭제 실패: ${error.message}` };
  }

  revalidatePath('/intranet/admin/activities');
  return { ok: true, message: '공익활동 실적을 삭제했습니다.' };
}
