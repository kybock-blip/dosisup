import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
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
      supabase.from('events').select('*').order('apply_start', { ascending: false }).limit(5),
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
      <main>
        {/* 1. 첫 화면 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className={home.heroImageUrl ? 'lg:col-span-7' : 'lg:col-span-10'}>
                <p className="text-[14px] font-semibold text-[#1b4d35]">{home.badge}</p>

                <h1 className="mt-4 max-w-3xl text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
                  {home.heroTitleLine1}
                  {home.heroTitleLine2 && (
                    <>
                      <br />
                      {home.heroTitleLine2}
                    </>
                  )}
                  {home.heroTitleHighlight}
                  {home.heroTitleSuffix}
                </h1>

                <p className="mt-6 max-w-[720px] text-[16px] leading-[1.75] text-[#555e59]">
                  {home.heroDesc}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/events"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-6 text-[16px] font-semibold text-white transition-colors hover:bg-[#143b28]"
                  >
                    교육·행사 신청
                  </Link>
                  <Link
                    href="/about"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-6 text-[16px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
                  >
                    협회 소개
                  </Link>
                </div>
              </div>

              {home.heroImageUrl && (
                <div className="lg:col-span-5">
                  <div className="overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={home.heroImageUrl}
                      alt="사단법인 한국도시숲진흥협회 도시숲 활동 사진"
                      className="h-64 w-full object-cover sm:h-72"
                    />
                  </div>
                </div>
              )}
            </div>

            <dl className="mt-12 grid gap-6 border-t border-[#d8ddd9] pt-8 sm:grid-cols-3">
              <div>
                <dt className="text-[14px] font-semibold text-[#555e59]">설립 근거</dt>
                <dd className="mt-1 text-[16px] font-medium text-[#222222]">
                  「민법」 제32조 · 산림청 소관 비영리 사단법인
                </dd>
              </div>
              <div>
                <dt className="text-[14px] font-semibold text-[#555e59]">참여 전문가</dt>
                <dd className="mt-1 text-[16px] font-medium text-[#222222]">
                  나무의사 · 수목치료기술자 · 숲해설가 · 산림치유지도사 · 유아숲지도사
                </dd>
              </div>
              <div>
                <dt className="text-[14px] font-semibold text-[#555e59]">설립 현황</dt>
                <dd className="mt-1 text-[16px] font-medium text-[#222222]">
                  설립 추진 중 (창립총회 및 주무관청 허가 준비)
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* 2. 주요 목적사업 (표/목록 형태, 번호·영어 제거) */}
        <section className="border-b border-[#d8ddd9] bg-[#f6f7f6] py-16 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#1b4d35] pb-4">
              <div>
                <h2 className="text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
                  {home.programsHeading}
                </h2>
                <p className="mt-2 text-[16px] text-[#555e59]">{home.programsSubheading}</p>
              </div>
              <Link
                href="/programs"
                className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[15px] font-semibold text-[#1b4d35] transition-colors hover:border-[#1b4d35]"
              >
                연간 사업계획 보기
              </Link>
            </div>

            {/* 데스크톱: 좌측 정렬 3열 표 */}
            <div className="hidden border-b border-[#d8ddd9] bg-white md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]">
                    <th scope="col" className="w-64 px-6 py-4">사업명</th>
                    <th scope="col" className="px-6 py-4">주요 추진 내용</th>
                    <th scope="col" className="w-36 px-6 py-4">정관 근거</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9] text-[16px]">
                  {home.corePrograms.map((p) => (
                    <tr key={p.code + p.title} className="hover:bg-[#f6f7f6]">
                      <th scope="row" className="px-6 py-5 align-top font-bold text-[#222222]">
                        {p.title}
                      </th>
                      <td className="px-6 py-5 align-top leading-[1.7] text-[#555e59]">{p.desc}</td>
                      <td className="px-6 py-5 align-top text-[14px] text-[#555e59]">정관 제4조</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 모바일: 목록 형태 */}
            <ul className="divide-y divide-[#d8ddd9] border-b border-[#d8ddd9] bg-white md:hidden">
              {home.corePrograms.map((p) => (
                <li key={p.code + p.title} className="px-4 py-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[17px] font-bold text-[#222222]">{p.title}</h3>
                    <span className="shrink-0 text-[14px] text-[#555e59]">정관 제4조</span>
                  </div>
                  <p className="mt-2 text-[16px] leading-[1.7] text-[#555e59]">{p.desc}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. 교육·행사 일정 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
              <div>
                <h2 className="text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
                  교육·행사 일정
                </h2>
                <p className="mt-2 text-[16px] text-[#555e59]">
                  산림 전문가 역량강화 세미나 및 시민 산림교육 일정을 확인하고 신청할 수 있습니다.
                </p>
              </div>
              <Link
                href="/events"
                className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
              >
                전체 일정 보기 →
              </Link>
            </div>

            {homeEvents.events.length === 0 ? (
              <div className="border-y border-[#d8ddd9] bg-[#f6f7f6] px-6 py-8 text-[16px] text-[#555e59]">
                현재 접수 중인 교육·행사 일정이 없습니다. 새로운 일정이 확정되는 대로 공지하겠습니다.
              </div>
            ) : (
              <ul className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9]">
                {homeEvents.events.map((ev) => {
                  const activeCount = homeEvents.counts.get(ev.id) ?? 0;
                  const statusInfo = computeEventStatus(ev, activeCount);
                  return (
                    <li
                      key={ev.id}
                      className="flex flex-col gap-4 py-5 md:flex-row md:items-center md:justify-between md:gap-6"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-row md:items-center md:gap-6">
                        <span className="shrink-0 font-mono text-[15px] text-[#555e59] tabular-nums md:w-52">
                          {ev.apply_start} ~ {ev.apply_end}
                        </span>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/events/${ev.id}`}
                            className="text-[17px] font-bold text-[#222222] hover:text-[#1b4d35] hover:underline underline-offset-4"
                          >
                            {ev.title}
                          </Link>
                        </div>
                        <span className="text-[15px] text-[#555e59] md:w-44 md:truncate">
                          {ev.location || '장소 추후 공지'}
                        </span>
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

        {/* 4. 공지사항 + 법인 운영 및 참여 안내 */}
        <section className="bg-[#f6f7f6] py-14 sm:py-16">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex items-end justify-between pb-4">
                <h2 className="text-[24px] leading-[1.35] font-bold text-[#222222]">공지사항</h2>
                <Link
                  href="/boards/notice"
                  className="inline-flex min-h-[44px] items-center text-[15px] font-semibold text-[#1b4d35] hover:underline underline-offset-4"
                >
                  전체 보기 →
                </Link>
              </div>

              <div className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white">
                {notices.length === 0 ? (
                  <p className="px-6 py-8 text-[16px] text-[#555e59]">
                    등록된 공지사항이 없습니다.
                  </p>
                ) : (
                  notices.map((n) =>
                    n.source === 'board' ? (
                      <Link
                        key={n.id}
                        href={`/boards/notice/${n.id}`}
                        className="flex min-h-[56px] flex-col justify-between gap-1 px-4 py-4 transition-colors hover:bg-[#f6f7f6] sm:flex-row sm:items-center sm:gap-4 sm:px-5"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {n.is_pinned && (
                            <span className="shrink-0 rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] px-2 py-0.5 text-[13px] font-bold text-[#1b4d35]">
                              공지
                            </span>
                          )}
                          {n.category && (
                            <span className="shrink-0 text-[14px] font-semibold text-[#1b4d35]">
                              [{n.category}]
                            </span>
                          )}
                          <span className="truncate text-[16px] font-medium text-[#222222]">
                            {n.title}
                          </span>
                        </div>
                        <span className="shrink-0 font-mono text-[14px] text-[#555e59] tabular-nums">
                          {formatDate(n.created_at)}
                        </span>
                      </Link>
                    ) : (
                      <details key={n.id} className="group px-4 py-4 open:bg-[#f6f7f6] sm:px-5">
                        <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                          <span className="text-[16px] font-medium text-[#222222] group-open:font-bold group-open:text-[#1b4d35]">
                            {n.title}
                          </span>
                          <span className="shrink-0 font-mono text-[14px] text-[#555e59] tabular-nums">
                            {formatDate(n.created_at)}
                          </span>
                        </summary>
                        <p className="mt-3 border-t border-[#d8ddd9] pt-3 whitespace-pre-wrap text-[16px] leading-[1.7] text-[#555e59]">
                          {n.content}
                        </p>
                      </details>
                    ),
                  )
                )}
              </div>

              {publicBoards.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px]">
                  <span className="font-semibold text-[#555e59]">게시판 바로가기:</span>
                  {publicBoards.map((b) => (
                    <Link
                      key={b.id}
                      href={`/boards/${b.slug}`}
                      className="inline-flex min-h-[44px] items-center font-medium text-[#1b4d35] hover:underline underline-offset-4"
                    >
                      {b.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-6">
                <h2 className="border-b border-[#d8ddd9] pb-3 text-[18px] font-bold text-[#222222]">
                  {home.joinTitle}
                </h2>
                <p className="mt-4 text-[16px] leading-[1.7] text-[#555e59]">{home.joinDesc}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/membership"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28]"
                  >
                    회원 안내 보기
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[6px] border border-[#222222] bg-white px-5 text-[15px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
                  >
                    회원 가입 신청
                  </Link>
                </div>
              </div>

              <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-6">
                <h2 className="border-b border-[#d8ddd9] pb-3 text-[18px] font-bold text-[#222222]">
                  법인 운영 안내
                </h2>
                <ul className="mt-2 divide-y divide-[#d8ddd9] text-[15px]">
                  <li>
                    <Link
                      href="/about#org"
                      className="flex min-h-[44px] items-center justify-between py-2 text-[#222222] hover:text-[#1b4d35]"
                    >
                      <span>조직도 및 기구 안내</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/about#articles"
                      className="flex min-h-[44px] items-center justify-between py-2 text-[#222222] hover:text-[#1b4d35]"
                    >
                      <span>정관 주요 내용 및 비영리 원칙</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/boards/resources"
                      className="flex min-h-[44px] items-center justify-between py-2 text-[#222222] hover:text-[#1b4d35]"
                    >
                      <span>정관·규정·결산 공시 자료실</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/ci"
                      className="flex min-h-[44px] items-center justify-between py-2 text-[#222222] hover:text-[#1b4d35]"
                    >
                      <span>협회 공식 CI 및 로고 사용 규정</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/programs#roadmap"
                      className="flex min-h-[44px] items-center justify-between py-2 text-[#222222] hover:text-[#1b4d35]"
                    >
                      <span>2027~2029 중기 사업계획</span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                </ul>
              </div>
            </aside>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
