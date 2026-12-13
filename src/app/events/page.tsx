import type { Metadata } from 'next';
import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';
import { computeEventStatus, type EventRow } from '@/lib/events-members';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '교육·행사',
  description: '사단법인 한국도시숲진흥협회 역량강화 교육, 세미나, 워크숍 및 공식 행사 온라인 접수',
};

export default async function EventsPage() {
  let events: EventRow[] = [];
  const countMap = new Map<string, number>();

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const [{ data: rows }, { data: counts }] = await Promise.all([
        supabase.from('events').select('*').order('apply_start', { ascending: false }),
        supabase.rpc('get_event_counts'),
      ]);
      events = (rows ?? []) as EventRow[];
      for (const c of (counts as { event_id: string; active_count: number }[] | null) ?? []) {
        countMap.set(c.event_id, Number(c.active_count) || 0);
      }
    } catch {
      events = [];
    }
  }

  return (
    <PublicShell active="/events">
      <main>
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              교육·행사 일정
            </h1>
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
              역량강화 세미나, 현장 워크숍, 시민 산림교육 및 협회 공식 행사 일정을 확인하고 온라인으로 신청할 수 있습니다.
            </p>
          </div>
        </section>

        <section className="bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            {events.length === 0 ? (
              <div className="border-y border-[#d8ddd9] bg-[#f6f7f6] px-6 py-10 text-[16px] text-[#555e59]">
                현재 등록된 교육·행사 일정이 없습니다. 새로운 일정이 확정되는 대로 공지하겠습니다.
              </div>
            ) : (
              <ul className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9]">
                {events.map((ev) => {
                  const activeCount = countMap.get(ev.id) ?? 0;
                  const statusInfo = computeEventStatus(ev, activeCount);
                  return (
                    <li
                      key={ev.id}
                      className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-6"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-row md:items-center md:gap-6">
                        <div className="shrink-0 space-y-0.5 md:w-52">
                          <div className="font-mono text-[15px] text-[#555e59] tabular-nums">
                            {ev.apply_start} ~ {ev.apply_end}
                          </div>
                          {ev.event_date && (
                            <div className="text-[14px] text-[#555e59]">{ev.event_date}</div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-semibold text-[#1b4d35]">{ev.category}</div>
                          <Link
                            href={`/events/${ev.id}`}
                            className="mt-0.5 block text-[18px] font-bold text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
                          >
                            {ev.title}
                          </Link>
                          {ev.summary && (
                            <p className="mt-1 line-clamp-1 text-[15px] text-[#555e59]">{ev.summary}</p>
                          )}
                        </div>

                        <div className="text-[15px] text-[#555e59] md:w-44">
                          <div className="truncate">{ev.location || '장소 추후 공지'}</div>
                          <div className="font-mono text-[14px] tabular-nums">
                            신청 {activeCount}
                            {ev.capacity > 0 ? ` / ${ev.capacity}명` : '명'}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 md:justify-end">
                        <span
                          className={`inline-block rounded-[4px] border px-2.5 py-1 text-[14px] font-semibold ${
                            statusInfo.canApply
                              ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                              : 'border-[#d8ddd9] bg-[#f6f7f6] text-[#555e59]'
                          }`}
                        >
                          {statusInfo.label}
                        </span>
                        <Link
                          href={`/events/${ev.id}`}
                          className={`inline-flex min-h-[44px] items-center justify-center rounded-[6px] px-5 text-[15px] font-semibold transition-colors ${
                            statusInfo.canApply
                              ? 'bg-[#1b4d35] text-white hover:bg-[#143b28]'
                              : 'border border-[#222222] bg-white text-[#222222] hover:bg-[#f6f7f6]'
                          }`}
                        >
                          {statusInfo.canApply ? '신청하기' : '상세 보기'}
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
