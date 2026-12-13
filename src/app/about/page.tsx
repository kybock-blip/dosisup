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
      <main>
        {/* 페이지 머리글 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              협회소개
            </h1>
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
              {about.pageDesc}
            </p>

            {about.bannerImageUrl && (
              <figure className="mt-8 overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={about.bannerImageUrl}
                  alt={about.bannerCaption || '사단법인 한국도시숲진흥협회 소개 이미지'}
                  className="h-64 w-full object-cover sm:h-80"
                />
                {about.bannerCaption && (
                  <figcaption className="border-t border-[#d8ddd9] px-4 py-3 text-[14px] text-[#555e59]">
                    {about.bannerCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </section>

        {/* 설립 취지 및 목적 + 기대 효과 (문단 중심) */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h2 className="border-b-2 border-[#1b4d35] pb-4 text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
              설립 취지 및 목적
            </h2>
            <div className="mt-6 max-w-3xl space-y-5 text-[16px] leading-[1.85] text-[#222222]">
              {about.purposeParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-12 max-w-3xl border-t border-[#d8ddd9] pt-8">
              <h3 className="text-[20px] font-bold text-[#222222]">기대 효과</h3>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-[16px] leading-[1.7] text-[#555e59]">
                {about.expectedEffects.map((item, i) => (
                  <li key={i} className="pl-1">
                    {item}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* 법인 조직 및 기구 */}
        <section id="org" className="border-b border-[#d8ddd9] bg-[#f6f7f6] py-16 sm:py-20">
          <div className="mx-auto max-w-[1200px] space-y-8 px-4 sm:px-8">
            <div className="border-b-2 border-[#1b4d35] pb-4">
              <h2 className="text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
                법인 조직 및 기구
              </h2>
              <p className="mt-2 text-[16px] text-[#555e59]">{about.orgSubtitle}</p>
            </div>

            <div className="rounded-[4px] border border-[#d8ddd9] bg-white p-6 sm:p-8">
              <div className="flex flex-col items-center text-center text-[15px]">
                <div className="w-full max-w-[260px] rounded-[4px] border border-[#1b4d35] bg-[#1b4d35] py-3 font-bold text-white">
                  총회 (정회원)
                </div>
                <div aria-hidden="true" className="h-6 w-px bg-[#555e59]" />
                <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-4 sm:flex-row">
                  <div className="w-full rounded-[4px] border-2 border-[#1b4d35] bg-[#edf4f0] px-4 py-3 font-semibold text-[#222222] sm:w-80">
                    이사회 (회장·이사장·부회장·이사 5~15명)
                  </div>
                  <div className="w-full rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] px-4 py-3 font-semibold text-[#222222] sm:w-48">
                    감사 (2명 이내)
                  </div>
                </div>
                <div aria-hidden="true" className="h-6 w-px bg-[#555e59]" />
                <div className="flex w-full max-w-2xl flex-col items-center justify-center gap-4 sm:flex-row">
                  <div className="w-full rounded-[4px] border border-[#d8ddd9] bg-white px-4 py-3 font-medium text-[#222222] sm:w-64">
                    사무국 (사무국장·직원)
                  </div>
                  <div className="w-full rounded-[4px] border border-[#d8ddd9] bg-white px-4 py-3 font-medium text-[#222222] sm:w-72">
                    상설·특별위원회 (정책·수목·교육 등)
                  </div>
                </div>
              </div>
            </div>

            {/* 데스크톱: 조직 표 */}
            <div className="hidden border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white md:block">
              <table className="w-full border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]">
                    <th scope="col" className="w-36 px-6 py-4">구분</th>
                    <th scope="col" className="w-64 px-6 py-4">구성</th>
                    <th scope="col" className="px-6 py-4">주요 역할</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9]">
                  {about.orgUnits.map((u) => (
                    <tr key={u.name} className="hover:bg-[#f6f7f6]">
                      <th scope="row" className="px-6 py-4 align-top font-bold text-[#1b4d35]">
                        {u.name}
                      </th>
                      <td className="px-6 py-4 align-top text-[#222222]">{u.members}</td>
                      <td className="px-6 py-4 align-top leading-[1.7] text-[#555e59]">{u.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 모바일: 조직 목록 */}
            <ul className="divide-y divide-[#d8ddd9] border-t-2 border-[#222222] border-b border-[#d8ddd9] bg-white md:hidden">
              {about.orgUnits.map((u) => (
                <li key={u.name} className="px-4 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-[17px] font-bold text-[#1b4d35]">{u.name}</h3>
                    <span className="text-[14px] font-medium text-[#222222]">{u.members}</span>
                  </div>
                  <p className="mt-2 text-[16px] leading-[1.7] text-[#555e59]">{u.role}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 정관 요약 & 주사무소 */}
        <section id="articles" className="bg-[#ffffff] py-14 sm:py-16">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-8 md:grid-cols-2">
            <div>
              <h2 className="border-b-2 border-[#222222] pb-3 text-[22px] font-bold text-[#222222]">
                정관 주요 내용 (요약)
              </h2>
              <dl className="divide-y divide-[#d8ddd9] border-b border-[#d8ddd9] text-[16px]">
                <div className="py-4">
                  <dt className="text-[14px] font-bold text-[#1b4d35]">제1조 (명칭)</dt>
                  <dd className="mt-1 text-[#222222]">{common.orgName}</dd>
                </div>
                <div className="py-4">
                  <dt className="text-[14px] font-bold text-[#1b4d35]">제3조 (주사무소 및 지부)</dt>
                  <dd className="mt-1 leading-[1.7] text-[#555e59]">
                    주사무소는 경기도에 두며, 필요 시 이사회 의결로 국내외 지부 또는 사무소 설치 가능
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-[14px] font-bold text-[#1b4d35]">제14·18·19조 (임원 및 운영)</dt>
                  <dd className="mt-1 leading-[1.7] text-[#555e59]">
                    회장(협회 대표·총회 의장)과 이사장(업무 총괄·이사회 의장·사무국 지휘)을 중심으로
                    부회장(5명 이내)·이사(5~15명)·감사(2명 이내)를 둠
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-[14px] font-bold text-[#1b4d35]">제43·51·54조 (재원 및 비영리 원칙)</dt>
                  <dd className="mt-1 leading-[1.7] text-[#555e59]">
                    입회비·회비, 후원금·보조금, 교육·연구·위탁 및 법령 범위 내 수익사업 수입으로
                    재원을 조달하며, 잉여금은 이월·기본재산 편입하고 해산 시 잔여재산도 회원에게
                    분배하지 않음
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <h2 className="border-b-2 border-[#222222] pb-3 text-[22px] font-bold text-[#222222]">
                주사무소 및 협력 기관
              </h2>
              <dl className="divide-y divide-[#d8ddd9] border-b border-[#d8ddd9] text-[16px]">
                <div className="py-4">
                  <dt className="text-[14px] font-bold text-[#1b4d35]">예정 소재지</dt>
                  <dd className="mt-1 leading-[1.7] text-[#555e59]">{about.hqAddress}</dd>
                </div>
                <div className="py-4">
                  <dt className="text-[14px] font-bold text-[#1b4d35]">협력 기관</dt>
                  <dd className="mt-1 leading-[1.7] text-[#555e59]">{about.hqPartners}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
