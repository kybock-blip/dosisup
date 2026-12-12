import Link from 'next/link';
import { notFound } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import EventRegisterForm from '@/components/EventRegisterForm';
import { createClient } from '@/lib/supabase-server';
import { computeEventStatus, type EventRow } from '@/lib/events-members';

export const dynamic = 'force-dynamic';

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: evRow }, { data: counts }, { data: authData }] = await Promise.all([
    supabase.from('events').select('*').eq('id', id).maybeSingle(),
    supabase.rpc('get_event_counts'),
    supabase.auth.getUser(),
  ]);

  if (!evRow) notFound();

  const ev = evRow as EventRow;
  const activeCount =
    ((counts as { event_id: string; active_count: number }[] | null) ?? []).find(
      (c) => c.event_id === ev.id
    )?.active_count ?? 0;

  const statusInfo = computeEventStatus(ev, Number(activeCount));
  const user = authData.user;

  let defaults = { name: '', email: user?.email ?? '', phone: '', specialty: '' };
  let alreadyApplied = false;

  if (user) {
    const [{ data: profile }, { data: myRegs }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
      supabase
        .from('event_registrations')
        .select('id, status')
        .eq('event_id', ev.id)
        .eq('user_id', user.id)
        .in('status', ['applied', 'confirmed'])
        .limit(1),
    ]);

    const p = profile as { name?: string; phone?: string; specialty?: string } | null;
    defaults = {
      name: p?.name ?? '',
      email: user.email ?? '',
      phone: p?.phone ?? '',
      specialty: p?.specialty ?? '',
    };
    alreadyApplied = Boolean(myRegs && myRegs.length > 0);
  }

  return (
    <PublicShell active="/events">
      <main className="mx-auto max-w-4xl space-y-6 px-5 pt-8 sm:px-8 sm:pt-10">
        <Link
          href="/events"
          className="inline-block text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
        >
          ← 교육·행사 목록으로
        </Link>

        <article className="space-y-6 rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-9">
          <header className="space-y-3 border-b border-sol-border pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sol-recess px-3 py-0.5 text-xs font-semibold text-sol-forest">
                {ev.category}
              </span>
              <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${statusInfo.badge}`}>
                {statusInfo.label}
              </span>
            </div>
            <h1 className="text-2xl leading-snug font-bold text-sol-deep sm:text-3xl">
              {ev.title}
            </h1>
            {ev.summary && <p className="text-sm text-sol-muted">{ev.summary}</p>}
          </header>

          {ev.poster_url && (
            <div className="overflow-hidden rounded-2xl border border-sol-border bg-sol-bg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ev.poster_url} alt={ev.title} className="max-h-[460px] w-full object-contain" />
            </div>
          )}

          <dl className="grid gap-3 rounded-2xl border border-sol-border bg-sol-bg p-5 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold text-sol-muted">신청 기간</dt>
              <dd className="mt-0.5 font-mono text-sol-deep tabular-nums">
                {ev.apply_start} ~ {ev.apply_end}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-sol-muted">행사 일시</dt>
              <dd className="mt-0.5 text-sol-deep">{ev.event_date || '추후 공지'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-sol-muted">장소</dt>
              <dd className="mt-0.5 text-sol-deep">{ev.location || '추후 공지'}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-sol-muted">접수 인원 / 정원</dt>
              <dd className="mt-0.5 font-mono font-semibold text-sol-forest tabular-nums">
                {activeCount}
                {ev.capacity > 0 ? ` / ${ev.capacity}명` : '명 (제한 없음)'}
              </dd>
            </div>
          </dl>

          {ev.content && (
            <div className="whitespace-pre-wrap text-[15px] leading-[1.8] text-sol-deep">
              {ev.content}
            </div>
          )}
        </article>

        <EventRegisterForm
          eventId={ev.id}
          eventTitle={ev.title}
          canApply={statusInfo.canApply}
          statusLabel={statusInfo.label}
          defaults={defaults}
          alreadyApplied={alreadyApplied}
        />
      </main>
    </PublicShell>
  );
}
