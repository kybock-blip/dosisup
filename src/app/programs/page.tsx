import type { Metadata } from 'next';
import PublicShell from '@/components/PublicShell';
import { getSiteContent } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '주요사업 안내',
  description: '사단법인 한국도시숲진흥협회의 6대 중점 공익사업 및 2027~2029 중기 사업계획 로드맵',
};

export default async function ProgramsPage() {
  const { common, programs } = await getSiteContent();

  return (
    <PublicShell active="/programs" common={common}>
      <main className="mx-auto max-w-6xl space-y-14 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="relative overflow-hidden rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            PROGRAMS &amp; ROADMAP
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            주요사업 안내
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-sol-muted">
            {programs.pageDesc}
          </p>
        </section>

        {programs.bannerImageUrl && (
          <figure className="overflow-hidden rounded-3xl border border-sol-border bg-sol-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={programs.bannerImageUrl}
              alt={programs.bannerCaption || '주요사업 대표 이미지'}
              className="h-64 w-full object-cover sm:h-80"
            />
            {programs.bannerCaption && (
              <figcaption className="border-t border-sol-border px-6 py-3 text-xs text-sol-muted">
                {programs.bannerCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* 6대 중점 사업 */}
        <section>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            SIX CORE INITIATIVES
          </p>
          <h2 className="mt-1 text-2xl font-bold text-sol-deep">6대 중점 추진사업</h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {programs.annualPrograms.map((p, idx) => (
              <div
                key={p.name + idx}
                className="flex flex-col justify-between rounded-2xl border border-sol-border bg-sol-surface p-6 transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-sol-recess px-3 py-0.5 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest">
                      사업 {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-lg font-bold text-sol-deep">{p.name}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-sol-deep/90">{p.detail}</p>
                </div>
                <p className="mt-4 rounded-xl bg-sol-bg px-3.5 py-2 text-xs text-sol-muted">
                  <span className="font-semibold text-sol-forest">추진 방법 · </span>
                  {p.method}
                </p>
              </div>
            ))}
          </div>
          {programs.programFootnote && (
            <p className="mt-4 text-xs text-sol-muted">{programs.programFootnote}</p>
          )}
        </section>

        {/* 분기별 추진 일정 */}
        <section className="rounded-3xl border border-sol-border bg-sol-surface p-7">
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            ANNUAL SCHEDULE
          </p>
          <h2 className="mt-1 text-2xl font-bold text-sol-deep">연간 사업 추진 일정 (2027년)</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {programs.quarters.map((item) => (
              <div
                key={item.code}
                className="rounded-2xl border border-sol-mint/70 bg-sol-bg/80 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-sol-forest px-3 py-0.5 font-[family-name:var(--font-display)] text-xs font-bold text-sol-sun">
                    {item.code}
                  </span>
                  <span className="text-xs font-semibold text-sol-muted">{item.q}</span>
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-sol-deep/90">{item.plan}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 중기 로드맵 */}
        <section id="roadmap">
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            3-YEAR ROADMAP
          </p>
          <h2 className="mt-1 text-2xl font-bold text-sol-deep">2027~2029 중기 발전 로드맵</h2>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {programs.roadmap.map((r, i) => (
              <div
                key={r.year + i}
                className="rounded-3xl border border-sol-mint bg-sol-surface p-6 transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5"
              >
                <div className="flex items-baseline justify-between border-b border-sol-border pb-3">
                  <span className="font-[family-name:var(--font-display)] text-3xl font-bold text-sol-forest tabular-nums">
                    {r.year}
                  </span>
                  <span className="rounded-full bg-sol-sun-soft px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sol-amber">
                    PHASE 0{i + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-sol-deep">{r.goal}</h3>
                <p className="mt-2 text-sm leading-relaxed text-sol-muted">{r.desc}</p>
              </div>
            ))}
          </div>
          {programs.roadmapFootnote && (
            <p className="mt-4 text-xs text-sol-muted">{programs.roadmapFootnote}</p>
          )}
        </section>
      </main>
    </PublicShell>
  );
}
