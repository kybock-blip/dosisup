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
      (c) => c.event_id === ev.id,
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
      <main className="mx-auto max-w-[1000px] space-y-8 px-4 py-8 sm:px-8 sm:py-12">
        <Link
          href="/events"
          className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
        >
          ← 교육·행사 목록으로
        </Link>

        <article className="space-y-8 border-t-2 border-[#222222] bg-white pt-6">
          <header className="space-y-3 border-b border-[#d8ddd9] pb-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-2.5 py-1 text-[14px] font-semibold text-[#222222]">
                {ev.category}
              </span>
              <span
                className={`rounded-[4px] border px-2.5 py-1 text-[14px] font-semibold ${
                  statusInfo.canApply
                    ? 'border-[#1b4d35]/30 bg-[#edf4f0] text-[#1b4d35]'
                    : 'border-[#d8ddd9] bg-[#f6f7f6] text-[#555e59]'
                }`}
              >
                {statusInfo.label}
              </span>
            </div>
            <h1 className="text-[28px] leading-[1.35] font-bold text-[#222222] sm:text-[34px]">
              {ev.title}
            </h1>
            {ev.summary && <p className="text-[16px] text-[#555e59]">{ev.summary}</p>}
          </header>

          {ev.poster_url && (
            <div className="overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ev.poster_url} alt={ev.title} className="max-h-[460px] w-full object-contain" />
            </div>
          )}

          <dl className="grid gap-4 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 text-[16px] sm:grid-cols-2">
            <div>
              <dt className="text-[14px] font-semibold text-[#555e59]">신청 기간</dt>
              <dd className="mt-1 font-mono text-[#222222] tabular-nums">
                {ev.apply_start} ~ {ev.apply_end}
              </dd>
            </div>
            <div>
              <dt className="text-[14px] font-semibold text-[#555e59]">행사 일시</dt>
              <dd className="mt-1 text-[#222222]">{ev.event_date || '추후 공지'}</dd>
            </div>
            <div>
              <dt className="text-[14px] font-semibold text-[#555e59]">장소</dt>
              <dd className="mt-1 text-[#222222]">{ev.location || '추후 공지'}</dd>
            </div>
            <div>
              <dt className="text-[14px] font-semibold text-[#555e59]">접수 인원 / 정원</dt>
              <dd className="mt-1 font-mono font-semibold text-[#1b4d35] tabular-nums">
                {activeCount}
                {ev.capacity > 0 ? ` / ${ev.capacity}명` : '명 (제한 없음)'}
              </dd>
            </div>
          </dl>

          {ev.content && (
            <div className="whitespace-pre-wrap text-[16px] leading-[1.8] text-[#222222]">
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
