import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
import { KufpaLockup } from '@/components/KufpaLogo';
import { getActiveBoards, getLatestNoticePosts } from '@/lib/boards-server';
import { computeEventStatus, type EventRow } from '@/lib/events-members';
import { getSiteContent } from '@/lib/site-content';
import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';
import { formatDate } from '@/lib/types';

export const dynamic = 'force-dynamic';

async function getHomeEvents(): Promise<{ events: EventRow[]; counts: Map<string, number> }> {
  const counts = new Map<string, number>();
  if (!hasSupabaseEnv()) return { events: [], counts };
  try {
    const supabase = await createClient();
    const [{ data: rows }, { data: countRows }] = await Promise.all([
      supabase.from('events').select('*').order('apply_start', { ascending: false }).limit(3),
      supabase.rpc('get_event_counts'),
    ]);
    for (const c of (countRows as { event_id: string; active_count: number }[] | null) ?? []) {
      counts.set(c.event_id, Number(c.active_count) || 0);
    }
    return { events: (rows ?? []) as EventRow[], counts };
  } catch {
    return { events: [], counts };
  }
}

export default async function HomePage() {
  const [site, notices, boards, homeEvents] = await Promise.all([
    getSiteContent(),
    getLatestNoticePosts(5),
    getActiveBoards(),
    getHomeEvents(),
  ]);
  const { common, home } = site;
  const publicBoards = boards.filter((b) => b.read_scope === 'public');

  return (
    <PublicShell active="/" common={common}>
      <main className="mx-auto w-full max-w-6xl space-y-16 px-5 pt-8 sm:px-8 sm:pt-10">
        {/* Eco Hero + Our Impact 통합 그리드 */}
        <section className="relative overflow-hidden rounded-[2rem] border border-sol-mint/50 bg-gradient-to-br from-sol-deep via-sol-forest to-[#3a7d5c] p-7 text-sol-surface shadow-[0_18px_48px_-24px_rgba(27,67,50,0.45)] sm:p-11">
          {home.heroImageUrl && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={home.heroImageUrl}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-28 mix-blend-luminosity"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sol-deep/85 via-sol-forest/75 to-[#3a7d5c]/80"
              />
            </>
          )}

          {/* 아르누보 유기적 곡선 + 태양광 아크 장식 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 420"
            className="pointer-events-none absolute -top-12 -right-12 h-[380px] w-[520px] opacity-20"
            fill="none"
          >
            <circle cx="460" cy="95" r="56" stroke="#FFD60A" strokeWidth="1.5" />
            <circle cx="460" cy="95" r="96" stroke="#95D5B2" strokeWidth="1" strokeDasharray="4 6" />
            <path d="M120 400C220 260 340 185 560 140" stroke="#95D5B2" strokeWidth="1.5" />
            <path d="M210 410C290 290 390 230 580 210" stroke="#FFD60A" strokeWidth="1.2" />
            <path
              d="M360 310C390 235 455 190 540 190C520 265 450 315 360 310Z"
              fill="#95D5B2"
              fillOpacity="0.28"
            />
          </svg>

          <div className="relative grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex rounded-2xl border border-sol-mint/30 bg-sol-deep/35 px-4 py-3 backdrop-blur-sm">
                <KufpaLockup variant="reverse" lang="en" size="sm" />
              </div>

              <div className="block">
                <div className="inline-flex items-center gap-2 rounded-full border border-sol-mint/40 bg-sol-deep/45 px-3.5 py-1 text-xs font-medium text-sol-mint backdrop-blur-sm">
                  <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
                  {home.badge}
                </div>
              </div>

              <h1 className="mt-5 text-3xl leading-[1.24] font-bold tracking-tight text-sol-surface sm:text-[44px]">
                {home.heroTitleLine1}
                <br />
                {home.heroTitleLine2}
                <span className="text-sol-sun">{home.heroTitleHighlight}</span>
                {home.heroTitleSuffix}
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-sol-bg/90 sm:text-base">
                {home.heroDesc}
              </p>

              <div className="mt-8 flex flex-wrap gap-2.5">
                <Link
                  href="/programs"
                  className="rounded-full bg-sol-sun px-5 py-2.5 text-sm font-bold text-sol-deep transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:bg-[#ffe14a]"
                >
                  주요사업 안내
                </Link>
                <Link
                  href="/events"
                  className="rounded-full border border-sol-mint/70 bg-sol-deep/35 px-5 py-2.5 text-sm font-medium text-sol-surface backdrop-blur-sm transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-surface/15"
                >
                  교육·행사 접수
                </Link>
                <Link
                  href="/boards"
                  className="rounded-full border border-sol-surface/40 bg-sol-deep/20 px-5 py-2.5 text-sm font-medium text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-surface/15"
                >
                  공지·자료실
                </Link>
                <Link
                  href="/membership"
                  className="rounded-full border border-sol-surface/35 px-5 py-2.5 text-sm font-medium text-sol-bg transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-surface/10"
                >
                  회원 가입·참여
                </Link>
              </div>
            </div>

            {/* Our Impact — Solarpunk 핵심 지표 카드 */}
            <aside className="lg:col-span-5">
              <div className="rounded-3xl border border-sol-mint/45 bg-sol-surface/95 p-5 text-sol-deep backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-sol-border pb-3">
                  <span className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                    OUR IMPACT
                  </span>
                  <span className="rounded-full bg-sol-sun-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sol-amber">
                    {home.impactBadge}
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {home.highlights.map((h) => (
                    <div
                      key={h.label}
                      className="rounded-2xl border border-sol-border/80 bg-sol-bg/70 p-3.5"
                    >
                      <dt className="text-[11px] font-medium text-sol-muted">{h.label}</dt>
                      <dd className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-sol-forest">
                        {h.value}
                      </dd>
                      <dd className="mt-0.5 text-[11px] leading-snug text-sol-muted">{h.desc}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </aside>
          </div>
        </section>

        {/* 주요 목적사업 — Solarpunk 그린 타일 */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                CORE INITIATIVES
              </p>
              <h2 className="mt-1 text-2xl font-bold text-sol-deep sm:text-3xl">
                {home.programsHeading}
              </h2>
              <p className="mt-1.5 text-sm text-sol-muted">{home.programsSubheading}</p>
            </div>
            <Link
              href="/programs"
              className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-forest transition-all duration-[350ms] ease-[var(--ease-sol)] hover:border-sol-forest hover:bg-sol-recess"
            >
              전체 사업계획 보기 →
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {home.corePrograms.map((p) => (
              <div
                key={p.code + p.title}
                className="group flex flex-col justify-between rounded-2xl border border-sol-border bg-sol-surface p-6 transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60 hover:shadow-[0_12px_30px_-18px_rgba(45,106,79,0.35)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sol-recess font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest transition-colors duration-[350ms] group-hover:bg-sol-forest group-hover:text-sol-sun">
                      {p.code}
                    </span>
                    <span className="font-mono text-[10px] font-medium tracking-wider text-sol-muted">
                      {p.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-sol-deep">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-sol-muted">{p.desc}</p>
                </div>
                <div className="mt-5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sol-sun" />
                  <span className="h-[2px] w-10 rounded-full bg-sol-mint transition-all duration-[350ms] group-hover:w-16 group-hover:bg-sol-forest" />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 다가오는 교육·행사 */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                UPCOMING EVENTS
              </p>
              <h2 className="mt-1 text-2xl font-bold text-sol-deep sm:text-3xl">
                교육·행사 온라인 접수
              </h2>
              <p className="mt-1.5 text-sm text-sol-muted">
                역량강화 세미나, 현장 워크숍 및 시민 산림교육 일정을 확인하고 바로 신청하세요.
              </p>
            </div>
            <Link
              href="/events"
              className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-forest transition-all duration-[350ms] ease-[var(--ease-sol)] hover:border-sol-forest hover:bg-sol-recess"
            >
              전체 일정 보기 →
            </Link>
          </div>

          {homeEvents.events.length === 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sol-border bg-sol-surface px-6 py-5 text-sm text-sol-muted">
              <span>현재 모집 중인 교육·행사 일정이 곧 공개됩니다.</span>
              <Link
                href="/events"
                className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
              >
                교육·행사 안내 페이지 →
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {homeEvents.events.map((ev) => {
                const activeCount = homeEvents.counts.get(ev.id) ?? 0;
                const statusInfo = computeEventStatus(ev, activeCount);
                return (
                  <Link
                    key={ev.id}
                    href={`/events/${ev.id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-sol-border bg-sol-surface p-5 transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60 hover:shadow-[0_12px_30px_-18px_rgba(45,106,79,0.35)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-sol-recess px-2.5 py-0.5 text-[11px] font-semibold text-sol-forest">
                          {ev.category}
                        </span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badge}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      <h3 className="mt-3 line-clamp-2 text-base font-bold text-sol-deep group-hover:text-sol-forest">
                        {ev.title}
                      </h3>
                      {ev.summary && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-sol-muted">
                          {ev.summary}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-sol-border/70 pt-3 text-xs text-sol-muted">
                      <span className="font-mono tabular-nums">
                        {ev.apply_start} ~ {ev.apply_end}
                      </span>
                      <span className="font-mono font-semibold text-sol-forest tabular-nums">
                        {activeCount}
                        {ev.capacity > 0 ? `/${ev.capacity}명` : '명'}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* 공지사항 + 커뮤니티 참여 */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex items-end justify-between">
              <div>
                <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                  COMMUNITY NOTICES
                </p>
                <h2 className="mt-1 text-2xl font-bold text-sol-deep">공지사항</h2>
              </div>
              <Link
                href="/boards/notice"
                className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
              >
                전체 보기 →
              </Link>
            </div>

            <div className="mt-4 divide-y divide-sol-border overflow-hidden rounded-2xl border border-sol-border bg-sol-surface">
              {notices.length === 0 ? (
                <p className="px-6 py-10 text-sm text-sol-muted">
                  등록된 공지사항이 없습니다. (관리자 로그인 후 공지사항을 등록할 수 있습니다.)
                </p>
              ) : (
                notices.map((n) =>
                  n.source === 'board' ? (
                    <Link
                      key={n.id}
                      href={`/boards/notice/${n.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition-colors duration-[350ms] hover:bg-sol-bg/70"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="shrink-0 font-mono text-xs text-sol-muted tabular-nums">
                          {formatDate(n.created_at)}
                        </span>
                        {n.is_pinned && (
                          <span className="shrink-0 rounded-full bg-sol-sun px-2 py-0.5 text-[10px] font-bold text-sol-deep">
                            공지
                          </span>
                        )}
                        {n.category && (
                          <span className="shrink-0 rounded-full bg-sol-recess px-2.5 py-0.5 text-[11px] font-semibold text-sol-forest">
                            {n.category}
                          </span>
                        )}
                        <span className="truncate text-[15px] font-medium text-sol-deep">
                          {n.title}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-sol-forest">→</span>
                    </Link>
                  ) : (
                    <details
                      key={n.id}
                      className="group px-5 py-4 transition-colors duration-[350ms] open:bg-sol-bg/70"
                    >
                      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-3.5">
                          <span className="shrink-0 font-mono text-xs text-sol-muted tabular-nums">
                            {formatDate(n.created_at)}
                          </span>
                          <span className="text-[15px] font-medium text-sol-deep group-open:font-semibold group-open:text-sol-forest">
                            {n.title}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sol-recess font-mono text-xs text-sol-forest group-open:hidden"
                        >
                          +
                        </span>
                        <span
                          aria-hidden="true"
                          className="hidden h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sol-forest font-mono text-xs text-sol-sun group-open:inline-flex"
                        >
                          −
                        </span>
                      </summary>
                      <p className="mt-3.5 rounded-xl border border-sol-mint/50 bg-sol-surface p-4 whitespace-pre-wrap text-sm leading-relaxed text-sol-muted">
                        {n.content}
                      </p>
                    </details>
                  )
                )
              )}
            </div>

            {publicBoards.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-sol-muted">게시판 바로가기:</span>
                {publicBoards.map((b) => (
                  <Link
                    key={b.id}
                    href={`/boards/${b.slug}`}
                    className="rounded-full border border-sol-border bg-sol-surface px-3.5 py-1 text-xs font-semibold text-sol-forest transition-colors hover:border-sol-forest hover:bg-sol-recess"
                  >
                    {b.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-sol-mint bg-gradient-to-br from-sol-recess via-sol-surface to-sol-sun-soft/60 p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sol-sun px-3 py-0.5 font-[family-name:var(--font-display)] text-[11px] font-bold text-sol-deep">
                JOIN US
              </span>
              <h3 className="mt-3 text-lg font-bold text-sol-deep">{home.joinTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-sol-muted">{home.joinDesc}</p>
              <Link
                href="/membership"
                className="mt-5 inline-block rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-deep"
              >
                회원 안내 보기 →
              </Link>
            </div>

            <div className="rounded-2xl border border-sol-border bg-sol-surface p-6">
              <p className="font-[family-name:var(--font-display)] text-[11px] font-bold tracking-wider text-sol-forest uppercase">
                OPEN GOVERNANCE
              </p>
              <h3 className="mt-1 text-base font-bold text-sol-deep">법인 운영 공개</h3>
              <ul className="mt-4 divide-y divide-sol-border text-sm">
                <li className="py-2.5 first:pt-0">
                  <Link
                    href="/about#org"
                    className="flex items-center justify-between text-sol-deep transition-colors hover:text-sol-forest"
                  >
                    <span>조직도 및 기구 안내</span>
                    <span className="font-mono text-xs text-sol-forest">→</span>
                  </Link>
                </li>
                <li className="py-2.5">
                  <Link
                    href="/about#articles"
                    className="flex items-center justify-between text-sol-deep transition-colors hover:text-sol-forest"
                  >
                    <span>정관 주요 내용 및 비영리 원칙</span>
                    <span className="font-mono text-xs text-sol-forest">→</span>
                  </Link>
                </li>
                <li className="py-2.5">
                  <Link
                    href="/boards/resources"
                    className="flex items-center justify-between text-sol-deep transition-colors hover:text-sol-forest"
                  >
                    <span>정관·규정·결산 공시 자료실</span>
                    <span className="font-mono text-xs text-sol-forest">→</span>
                  </Link>
                </li>
                <li className="py-2.5">
                  <Link
                    href="/ci"
                    className="flex items-center justify-between text-sol-deep transition-colors hover:text-sol-forest"
                  >
                    <span>협회 공식 CI 및 로고 사용 규정</span>
                    <span className="font-mono text-xs text-sol-forest">→</span>
                  </Link>
                </li>
                <li className="py-2.5 last:pb-0">
                  <Link
                    href="/programs#roadmap"
                    className="flex items-center justify-between text-sol-deep transition-colors hover:text-sol-forest"
                  >
                    <span>2027~2029 중기 사업계획 로드맵</span>
                    <span className="font-mono text-xs text-sol-forest">→</span>
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </section>
      </main>
    </PublicShell>
  );
}
