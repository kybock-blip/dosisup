import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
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

  const [{ data: eventRows, error: evErr }, { data: regRows }] = await Promise.all([
    supabase.from('events').select('*').order('created_at', { ascending: false }),
    supabase.from('event_registrations').select('*').order('created_at', { ascending: false }),
  ]);

  const eventsTableReady = !evErr;
  const events = (eventRows ?? []) as EventRow[];
  const registrations = (regRows ?? []) as EventRegistrationRow[];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <div>
          <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">교육·행사 및 신청자 관리</h1>
          <p className="mt-1.5 text-[15px] text-[#555e59]">
            교육·행사 공고를 등록·수정하고 온라인 신청자 확인, 상태(접수·확정·취소) 변경 및 CSV 다운로드를 처리합니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/events"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#1b4d35] bg-white px-4 text-[14px] font-semibold text-[#1b4d35] hover:bg-[#edf4f0]"
          >
            공개 교육·행사 보기 ↗
          </Link>
          <Link
            href="/intranet/admin"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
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
