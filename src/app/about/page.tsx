import type { Metadata } from 'next';
import PublicShell from '@/components/PublicShell';
import { getSiteContent } from '@/lib/site-content';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: '협회소개',
  description: '사단법인 한국도시숲진흥협회의 설립취지, 조직 구성 및 정관 핵심 내용 안내',
};

export default async function AboutPage() {
  const { common, about } = await getSiteContent();

  return (
    <PublicShell active="/about" common={common}>
      <main className="mx-auto max-w-6xl space-y-14 px-5 pt-8 sm:px-8 sm:pt-10">
        {/* Solarpunk 페이지 헤더 */}
        <section className="relative overflow-hidden rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            ABOUT KUFPA
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            협회소개
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-sol-muted">
            {about.pageDesc}
          </p>
        </section>

        {about.bannerImageUrl && (
          <figure className="overflow-hidden rounded-3xl border border-sol-border bg-sol-surface">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={about.bannerImageUrl}
              alt={about.bannerCaption || '협회 소개 대표 이미지'}
              className="h-64 w-full object-cover sm:h-80"
            />
            {about.bannerCaption && (
              <figcaption className="border-t border-sol-border px-6 py-3 text-xs text-sol-muted">
                {about.bannerCaption}
              </figcaption>
            )}
          </figure>
        )}

        {/* 설립취지 및 기대효과 */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7 lg:col-span-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              PURPOSE &amp; VISION
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-sol-deep">설립 취지 및 목적</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-sol-deep/90">
              {about.purposeParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-sol-mint bg-gradient-to-b from-sol-recess/70 to-sol-surface p-7 lg:col-span-5">
            <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              5대 기대 효과
            </h3>
            <ol className="mt-4 space-y-3 text-sm">
              {about.expectedEffects.map((item, i) => (
                <li
                  key={i}
                  className="flex gap-3 rounded-2xl border border-sol-border/70 bg-sol-surface/90 p-3.5"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sol-sun font-[family-name:var(--font-display)] text-xs font-bold text-sol-deep">
                    {i + 1}
                  </span>
                  <span className="leading-relaxed text-sol-deep/90">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 법인 조직 및 기구 */}
        <section id="org" className="space-y-6">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              GOVERNANCE STRUCTURE
            </p>
            <h2 className="mt-1 text-2xl font-bold text-sol-deep">법인 조직 및 기구</h2>
            <p className="mt-1 text-sm text-sol-muted">{about.orgSubtitle}</p>
          </div>

          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7 sm:p-8">
            <div className="flex flex-col items-center text-center text-sm">
              <div className="w-60 rounded-full bg-sol-forest py-3 font-bold text-sol-surface shadow-sm">
                총회 (정회원)
              </div>
              <div className="h-6 w-0.5 bg-sol-mint" />
              <div className="flex flex-wrap justify-center gap-4">
                <div className="w-72 rounded-2xl border-2 border-sol-forest bg-sol-recess px-4 py-3 font-semibold text-sol-deep">
                  이사회 (회장·이사장·부회장·이사 5~15명)
                </div>
                <div className="w-44 rounded-2xl border border-sol-amber/40 bg-sol-sun-soft py-3 font-semibold text-sol-amber">
                  감사 (2명 이내)
                </div>
              </div>
              <div className="h-6 w-0.5 bg-sol-mint" />
              <div className="flex flex-wrap justify-center gap-4">
                <div className="w-56 rounded-2xl border border-sol-border bg-sol-bg py-3 font-medium text-sol-deep">
                  사무국 (사무국장·직원)
                </div>
                <div className="w-64 rounded-2xl border border-sol-border bg-sol-bg px-4 py-3 font-medium text-sol-deep">
                  상설·특별위원회 (정책·수목·교육 등)
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-sol-border bg-sol-surface">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-sol-border bg-sol-recess/80 text-xs text-sol-muted">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">구분</th>
                  <th className="px-5 py-3.5 font-semibold">구성</th>
                  <th className="px-5 py-3.5 font-semibold">주요 역할</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sol-border/70">
                {about.orgUnits.map((u) => (
                  <tr key={u.name} className="hover:bg-sol-bg/70">
                    <td className="whitespace-nowrap px-5 py-3.5 font-bold text-sol-forest">
                      {u.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-sol-deep">{u.members}</td>
                    <td className="px-5 py-3.5 text-sol-muted">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 정관 요약 & 소재지 */}
        <section id="articles" className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ARTICLES OF INCORPORATION
            </p>
            <h2 className="mt-1 text-xl font-bold text-sol-deep">정관 주요 내용 (요약)</h2>
            <dl className="mt-5 divide-y divide-sol-border text-sm">
              <div className="py-3.5 first:pt-0">
                <dt className="text-xs font-bold text-sol-forest">제1조 (명칭)</dt>
                <dd className="mt-1 text-sol-deep">{common.orgName}</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs font-bold text-sol-forest">제3조 (주사무소 및 지부)</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  주사무소는 경기도에 두며, 필요 시 이사회 의결로 국내외 지부 또는 사무소 설치 가능
                </dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs font-bold text-sol-forest">제14·18·19조 (임원 및 운영)</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  회장(협회 대표·총회 의장)과 이사장(업무 총괄·이사회 의장·사무국 지휘)을 중심으로
                  부회장(5명 이내)·이사(5~15명)·감사(2명 이내)를 둠
                </dd>
              </div>
              <div className="py-3.5 last:pb-0">
                <dt className="text-xs font-bold text-sol-forest">제43·51·54조 (재원 및 비영리 원칙)</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  입회비·회비, 후원금·보조금, 교육·연구·위탁 및 법령 범위 내 수익사업 수입으로
                  재원을 조달하며, 잉여금은 이월·기본재산 편입하고 해산 시 잔여재산도 회원에게
                  분배하지 않음
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              HEADQUARTERS &amp; PARTNERS
            </p>
            <h2 className="mt-1 text-xl font-bold text-sol-deep">주사무소 안내</h2>
            <dl className="mt-5 divide-y divide-sol-border text-sm">
              <div className="py-3.5 first:pt-0">
                <dt className="text-xs font-bold text-sol-forest">예정 소재지</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">{about.hqAddress}</dd>
              </div>
              <div className="py-3.5 last:pb-0">
                <dt className="text-xs font-bold text-sol-forest">협력 기관</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">{about.hqPartners}</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
