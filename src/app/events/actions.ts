'use server';

import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { createAdminClient, createClient } from '@/lib/supabase-server';
import { computeEventStatus, type EventRow } from '@/lib/events-members';
import { notifyEventRegistration } from '@/lib/notify';

export type EventActionResult = { ok: boolean; message: string };

export async function registerForEventAction(formData: FormData): Promise<EventActionResult> {
  const eventId = String(formData.get('event_id') ?? '').trim();
  const name = String(formData.get('name') ?? '').trim();
  const phone = String(formData.get('phone') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const specialty = String(formData.get('specialty') ?? '').trim();
  const note = String(formData.get('note') ?? '').trim();
  const privacyAgreed = formData.get('privacy_agreed') === 'true';

  if (!privacyAgreed) {
    return { ok: false, message: '개인정보 수집 및 이용에 동의해 주세요.' };
  }
  if (!eventId) return { ok: false, message: '행사 정보가 올바르지 않습니다.' };
  if (!name) return { ok: false, message: '성명을 입력해주세요.' };
  if (!phone) return { ok: false, message: '연락처를 입력해주세요.' };
  if (!email || !email.includes('@')) return { ok: false, message: '올바른 이메일을 입력해주세요.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: ev, error: evErr } = await supabase
    .from('events')
    .select('*')
    .eq('id', eventId)
    .maybeSingle();

  if (evErr || !ev) {
    return { ok: false, message: '해당 교육·행사를 찾을 수 없습니다.' };
  }

  const { data: counts } = await supabase.rpc('get_event_counts');
  const activeCount =
    ((counts as { event_id: string; active_count: number }[] | null) ?? []).find(
      (c) => c.event_id === eventId
    )?.active_count ?? 0;

  const statusInfo = computeEventStatus(ev as EventRow, Number(activeCount));
  if (!statusInfo.canApply) {
    return { ok: false, message: `현재 접수할 수 없는 상태입니다. (${statusInfo.label})` };
  }

  // 비로그인 신청자도 동일 이메일 중복 신청을 차단할 수 있도록 최소 조회(id 1건)에만 service_role 사용
  const admin = createAdminClient();
  if (admin) {
    const { data: dup } = await admin
      .from('event_registrations')
      .select('id')
      .eq('event_id', eventId)
      .ilike('email', email)
      .in('status', ['applied', 'confirmed'])
      .limit(1);

    if (dup && dup.length > 0) {
      return { ok: false, message: '해당 이메일로 이미 신청된 내역이 있습니다.' };
    }
  }

  const { error: insertErr } = await supabase.from('event_registrations').insert({
    event_id: eventId,
    user_id: user?.id ?? null,
    name,
    phone,
    email,
    specialty,
    note,
    status: 'applied',
  });

  if (insertErr) {
    return { ok: false, message: `접수 처리 실패: ${insertErr.message}` };
  }

  await notifyEventRegistration({
    action: 'registered',
    eventTitle: (ev as EventRow).title,
    applicantName: name,
    phone,
    email,
  });

  revalidatePath('/events');
  revalidatePath(`/events/${eventId}`);
  revalidatePath('/mypage');
  revalidatePath('/intranet/admin/events');
  return { ok: true, message: '신청이 정상 접수되었습니다.' };
}

export async function cancelMyRegistrationAction(regId: string): Promise<EventActionResult> {
  const auth = await requireUser();
  if (!auth) return { ok: false, message: '로그인이 필요합니다.' };

  const { data: regRow } = await auth.supabase
    .from('event_registrations')
    .select('name, email, event_id')
    .eq('id', regId)
    .eq('user_id', auth.userId)
    .maybeSingle();

  const { error } = await auth.supabase
    .from('event_registrations')
    .update({ status: 'cancelled' })
    .eq('id', regId)
    .eq('user_id', auth.userId);

  if (error) {
    return { ok: false, message: `취소 실패: ${error.message}` };
  }

  if (regRow?.event_id) {
    const { data: evRow } = await auth.supabase
      .from('events')
      .select('title')
      .eq('id', regRow.event_id)
      .maybeSingle();

    await notifyEventRegistration({
      action: 'cancelled',
      eventTitle: evRow?.title || '교육·행사',
      applicantName: regRow.name || auth.name,
      email: regRow.email || auth.email,
    });
  }

  revalidatePath('/events');
  revalidatePath('/mypage');
  revalidatePath('/intranet/admin/events');
  return { ok: true, message: '신청을 취소했습니다.' };
}
