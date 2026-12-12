import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createAdminClient, createClient } from '@/lib/supabase-server';
import AdminEventManager from '@/components/AdminEventManager';
import type { EventRegistrationRow, EventRow } from '@/lib/events-members';

export const dynamic = 'force-dynamic';

export default async function AdminEventsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const reader = createAdminClient() ?? supabase;

  const [{ data: eventRows, error: evErr }, { data: regRows }] = await Promise.all([
    reader.from('events').select('*').order('created_at', { ascending: false }),
    reader.from('event_registrations').select('*').order('created_at', { ascending: false }),
  ]);

  const eventsTableReady = !evErr;
  const events = (eventRows ?? []) as EventRow[];
  const registrations = (regRows ?? []) as EventRegistrationRow[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            EVENTS &amp; REGISTRATIONS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">교육·행사 및 신청자 관리</h1>
          <p className="mt-1 text-xs text-sol-muted">
            교육·행사 공고를 등록·수정하고 온라인 신청자 확인, 상태(접수·확정·취소) 변경 및 CSV 다운로드를 처리합니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/events"
            className="rounded-full border border-sol-mint bg-sol-recess px-4 py-1.5 text-xs font-semibold text-sol-forest transition-colors hover:bg-sol-mint/40"
          >
            공개 교육·행사 보기 ↗
          </Link>
          <Link
            href="/intranet/admin"
            className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
          >
            ← 관리자 홈으로
          </Link>
        </div>
      </div>

      <AdminEventManager
        events={events}
        registrations={registrations}
        eventsTableReady={eventsTableReady}
      />
    </div>
  );
}
