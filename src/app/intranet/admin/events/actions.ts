'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { isSafeHttpUrl } from '@/lib/boards';
import type { EventStatusOverride, RegistrationStatus } from '@/lib/events-members';
import { notifyEventRegistration } from '@/lib/notify';

export type AdminEventResult = { ok: boolean; message: string };

function parseEventPayload(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? '교육·세미나').trim();
  const summary = String(formData.get('summary') ?? '').trim();
  const content = String(formData.get('content') ?? '').trim();
  const apply_start = String(formData.get('apply_start') ?? '').trim();
  const apply_end = String(formData.get('apply_end') ?? '').trim();
  const event_date = String(formData.get('event_date') ?? '').trim();
  const location = String(formData.get('location') ?? '').trim();
  const capacity = Math.max(0, Number(formData.get('capacity') ?? 30) || 0);
  const rawOverride = String(formData.get('status_override') ?? 'auto');
  const status_override: EventStatusOverride =
    rawOverride === 'open' || rawOverride === 'closed_early' || rawOverride === 'ended'
      ? rawOverride
      : 'auto';
  const rawPoster = String(formData.get('poster_url') ?? '').trim();
  const poster_url = rawPoster && isSafeHttpUrl(rawPoster) ? rawPoster : null;

  return {
    title,
    category,
    summary,
    content,
    apply_start,
    apply_end,
    event_date,
    location,
    capacity,
    status_override,
    poster_url,
  };
}

function revalidateEvents(eventId?: string) {
  revalidatePath('/events');
  revalidatePath('/mypage');
  revalidatePath('/intranet/admin/events');
  if (eventId) revalidatePath(`/events/${eventId}`);
}

export async function createEventAction(formData: FormData): Promise<AdminEventResult> {
  const me = await requireAdmin();
  if (!me) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const payload = parseEventPayload(formData);
  if (!payload.title) return { ok: false, message: '행사 제목을 입력해주세요.' };
  if (!payload.apply_start || !payload.apply_end) {
    return { ok: false, message: '신청 시작일과 종료일을 입력해주세요.' };
  }

  const { error } = await me.supabase.from('events').insert(payload);

  if (error) {
    if (error.message.includes('events')) {
      return {
        ok: false,
        message: 'DB에 events 테이블이 없습니다. supabase/migrations/003_events_members.sql을 먼저 실행하세요.',
      };
    }
    return { ok: false, message: `등록 실패: ${error.message}` };
  }

  revalidateEvents();
  return { ok: true, message: `"${payload.title}" 공고를 등록했습니다.` };
}

export async function updateEventAction(formData: FormData): Promise<AdminEventResult> {
  const me = await requireAdmin();
  if (!me) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const id = String(formData.get('id') ?? '').trim();
  const payload = parseEventPayload(formData);
  if (!id) return { ok: false, message: '대상 행사 ID가 없습니다.' };
  if (!payload.title) return { ok: false, message: '행사 제목을 입력해주세요.' };

  const { error } = await me.supabase.from('events').update(payload).eq('id', id);

  if (error) {
    return { ok: false, message: `수정 실패: ${error.message}` };
  }

  revalidateEvents(id);
  return { ok: true, message: `"${payload.title}" 공고를 수정했습니다.` };
}

export async function deleteEventAction(id: string): Promise<AdminEventResult> {
  const me = await requireAdmin();
  if (!me) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const { error } = await me.supabase.from('events').delete().eq('id', id);
  if (error) return { ok: false, message: `삭제 실패: ${error.message}` };

  revalidateEvents(id);
  return { ok: true, message: '행사 공고와 신청 내역을 삭제했습니다.' };
}

export async function updateRegistrationStatusAction(
  regId: string,
  eventId: string,
  status: RegistrationStatus
): Promise<AdminEventResult> {
  const me = await requireAdmin();
  if (!me) {
    return { ok: false, message: '관리자 권한이 필요합니다.' };
  }

  const { data: updatedReg, error } = await me.supabase
    .from('event_registrations')
    .update({ status })
    .eq('id', regId)
    .select('name, email')
    .maybeSingle();

  if (error) return { ok: false, message: `상태 변경 실패: ${error.message}` };

  if (status === 'confirmed' || status === 'cancelled') {
    const { data: evRow } = await me.supabase
      .from('events')
      .select('title')
      .eq('id', eventId)
      .maybeSingle();

    await notifyEventRegistration({
      action: status,
      eventTitle: evRow?.title || '교육·행사',
      applicantName: updatedReg?.name || '신청자',
      email: updatedReg?.email || undefined,
      actorName: `${me.name} (${me.position})`,
    });
  }

  revalidateEvents(eventId);
  return { ok: true, message: '신청 상태를 변경했습니다.' };
}
