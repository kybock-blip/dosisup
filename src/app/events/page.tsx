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
      <main className="mx-auto max-w-6xl space-y-10 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            EDUCATION &amp; EVENTS
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            교육·행사 온라인 접수
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-sol-muted">
            역량강화 세미나, 현장 워크숍, 시민 산림교육 및 협회 공식 행사 일정을 확인하고 온라인으로 신청할 수 있습니다.
          </p>
        </section>

        {events.length === 0 ? (
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-10 text-center text-sm text-sol-muted">
            현재 등록된 교육·행사가 없습니다. (관리자가 교육·행사를 등록하면 표시됩니다.)
          </div>
        ) : (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => {
              const activeCount = countMap.get(ev.id) ?? 0;
              const statusInfo = computeEventStatus(ev, activeCount);
              return (
                <Link
                  key={ev.id}
                  href={`/events/${ev.id}`}
                  className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-sol-border bg-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60 hover:shadow-[0_12px_30px_-18px_rgba(45,106,79,0.35)]"
                >
                  <div>
                    {ev.poster_url ? (
                      <div className="aspect-[16/9] w-full overflow-hidden bg-sol-recess">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ev.poster_url}
                          alt={ev.title}
                          className="h-full w-full object-cover transition-transform duration-[350ms] group-hover:scale-[1.03]"
                        />
                      </div>
                    ) : null}

                    <div className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full bg-sol-recess px-3 py-0.5 text-[11px] font-semibold text-sol-forest">
                          {ev.category}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badge}`}>
                          {statusInfo.label}
                        </span>
                      </div>

                      <h2 className="mt-3 text-lg font-bold text-sol-deep group-hover:text-sol-forest">
                        {ev.title}
                      </h2>
                      {ev.summary && (
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-sol-muted">
                          {ev.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-sol-border/70 bg-sol-bg/50 px-6 py-4 text-xs text-sol-muted">
                    <div className="flex justify-between gap-2">
                      <span>신청기간</span>
                      <span className="font-mono text-sol-deep tabular-nums">
                        {ev.apply_start} ~ {ev.apply_end}
                      </span>
                    </div>
                    {ev.event_date && (
                      <div className="flex justify-between gap-2">
                        <span>일시</span>
                        <span className="text-sol-deep">{ev.event_date}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span>신청현황</span>
                      <span className="font-mono font-semibold text-sol-forest tabular-nums">
                        {activeCount}
                        {ev.capacity > 0 ? ` / ${ev.capacity}명` : '명'}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </main>
    </PublicShell>
  );
}
