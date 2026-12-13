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
      <main>
        {/* 페이지 머리글 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              주요사업 안내
            </h1>
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
              {programs.pageDesc}
            </p>

            {programs.bannerImageUrl && (
              <figure className="mt-8 overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={programs.bannerImageUrl}
                  alt={programs.bannerCaption || '사단법인 한국도시숲진흥협회 주요사업 이미지'}
                  className="h-64 w-full object-cover sm:h-80"
                />
                {programs.bannerCaption && (
                  <figcaption className="border-t border-[#d8ddd9] px-4 py-3 text-[14px] text-[#555e59]">
                    {programs.bannerCaption}
                  </figcaption>
                )}
              </figure>
            )}
          </div>
        </section>

        {/* 6대 중점 추진사업 */}
        <section className="border-b border-[#d8ddd9] bg-[#f6f7f6] py-16 sm:py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h2 className="border-b-2 border-[#1b4d35] pb-4 text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
              6대 중점 추진사업
            </h2>

            {/* 데스크톱 표 */}
            <div className="hidden border-b border-[#d8ddd9] bg-white md:block">
              <table className="w-full border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]">
                    <th scope="col" className="w-60 px-6 py-4">사업명</th>
                    <th scope="col" className="px-6 py-4">주요 내용</th>
                    <th scope="col" className="w-72 px-6 py-4">추진 방법</th>
                    <th scope="col" className="w-32 px-6 py-4">정관 근거</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9]">
                  {programs.annualPrograms.map((p, idx) => (
                    <tr key={p.name + idx} className="hover:bg-[#f6f7f6]">
                      <th scope="row" className="px-6 py-5 align-top font-bold text-[#222222]">
                        {p.name}
                      </th>
                      <td className="px-6 py-5 align-top leading-[1.7] text-[#222222]">{p.detail}</td>
                      <td className="px-6 py-5 align-top leading-[1.7] text-[#555e59]">{p.method}</td>
                      <td className="px-6 py-5 align-top text-[14px] text-[#555e59]">
                        {p.basis || '정관 제4조'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* 모바일 목록 */}
            <ul className="divide-y divide-[#d8ddd9] border-b border-[#d8ddd9] bg-white md:hidden">
              {programs.annualPrograms.map((p, idx) => (
                <li key={p.name + idx} className="px-4 py-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[17px] font-bold text-[#222222]">{p.name}</h3>
                    <span className="shrink-0 text-[14px] text-[#555e59]">
                      {p.basis || '정관 제4조'}
                    </span>
                  </div>
                  <p className="mt-2 text-[16px] leading-[1.7] text-[#222222]">{p.detail}</p>
                  <p className="mt-2 text-[14px] leading-[1.6] text-[#555e59]">
                    <span className="font-semibold text-[#1b4d35]">추진 방법:</span> {p.method}
                  </p>
                </li>
              ))}
            </ul>

            {programs.programFootnote && (
              <p className="mt-4 text-[14px] text-[#555e59]">{programs.programFootnote}</p>
            )}
          </div>
        </section>

        {/* 연간 분기별 추진 일정 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h2 className="border-b-2 border-[#222222] pb-4 text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
              연간 사업 추진 일정 (2027년)
            </h2>

            <div className="hidden border-b border-[#d8ddd9] md:block">
              <table className="w-full border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]">
                    <th scope="col" className="w-36 px-6 py-4">분기</th>
                    <th scope="col" className="px-6 py-4">주요 추진 계획</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9]">
                  {programs.quarters.map((item, idx) => (
                    <tr key={item.code || idx} className="hover:bg-[#f6f7f6]">
                      <th scope="row" className="px-6 py-4 font-bold text-[#1b4d35]">
                        {item.q}
                      </th>
                      <td className="px-6 py-4 leading-[1.7] text-[#222222]">{item.plan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-[#d8ddd9] border-b border-[#d8ddd9] md:hidden">
              {programs.quarters.map((item, idx) => (
                <li key={item.code || idx} className="py-4">
                  <h3 className="text-[16px] font-bold text-[#1b4d35]">{item.q}</h3>
                  <p className="mt-1.5 text-[16px] leading-[1.7] text-[#222222]">{item.plan}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 2027~2029 중기 발전 계획 */}
        <section id="roadmap" className="bg-[#f6f7f6] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h2 className="border-b-2 border-[#1b4d35] pb-4 text-[24px] leading-[1.35] font-bold text-[#222222] sm:text-[28px]">
              2027~2029 중기 발전 계획
            </h2>

            <div className="hidden border-b border-[#d8ddd9] bg-white md:block">
              <table className="w-full border-collapse text-left text-[16px]">
                <thead>
                  <tr className="border-b border-[#d8ddd9] bg-[#ecefed] text-[14px] font-semibold text-[#222222]">
                    <th scope="col" className="w-32 px-6 py-4">연도</th>
                    <th scope="col" className="w-64 px-6 py-4">단계 목표</th>
                    <th scope="col" className="px-6 py-4">세부 추진 방향</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#d8ddd9]">
                  {programs.roadmap.map((r, i) => (
                    <tr key={r.year + i} className="hover:bg-[#f6f7f6]">
                      <th scope="row" className="px-6 py-5 align-top font-mono font-bold text-[#1b4d35] tabular-nums">
                        {r.year}년
                      </th>
                      <td className="px-6 py-5 align-top font-bold text-[#222222]">{r.goal}</td>
                      <td className="px-6 py-5 align-top leading-[1.7] text-[#555e59]">{r.desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-[#d8ddd9] border-b border-[#d8ddd9] bg-white md:hidden">
              {programs.roadmap.map((r, i) => (
                <li key={r.year + i} className="px-4 py-5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[16px] font-bold text-[#1b4d35] tabular-nums">
                      {r.year}년
                    </span>
                    <h3 className="text-[17px] font-bold text-[#222222]">{r.goal}</h3>
                  </div>
                  <p className="mt-2 text-[16px] leading-[1.7] text-[#555e59]">{r.desc}</p>
                </li>
              ))}
            </ul>

            {programs.roadmapFootnote && (
              <p className="mt-4 text-[14px] text-[#555e59]">{programs.roadmapFootnote}</p>
            )}
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
