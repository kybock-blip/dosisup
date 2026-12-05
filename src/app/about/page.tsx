import PublicShell from '@/components/PublicShell';

const ORG_UNITS = [
  { name: '총회', members: '정회원 (50명 예정)', role: '사업계획·예산·결산·임원 선임 등 법인 최고 의결기구' },
  { name: '이사회', members: '회장·부회장·일반이사 (10명)', role: '목적사업 집행 및 법인 운영 중요사항 심의·의결' },
  { name: '감사', members: '감사 (2명)', role: '법인 업무 집행 및 재정·회계 감사' },
  { name: '사무국', members: '사무국장·상근직원', role: '법인 행정, 회계, 회원관리 및 사업 실무 운영' },
  { name: '전문위원회', members: '수목관리·도시숲·산림교육 등', role: '분야별 전문 검토, 자문 및 연구·교육사업 수행' },
];

const EXPECTED_EFFECTS = [
  '산림 전문가 네트워크 구축과 역량 강화를 통한 수목·산림 관리기술 발전',
  '산림교육과 시민참여 프로그램 활성화로 국민의 산림복지 증진',
  '도시숲·생활권 수목의 체계적 보전·관리를 통한 쾌적하고 안전한 생활환경 조성',
  '연구·정책개발 및 민관 협력 확대로 국가·지자체 산림정책의 효율적 추진 지원',
  '기후변화 대응과 탄소중립 실현을 위한 도시숲의 공익적 기능 확대',
];

export default function AboutPage() {
  return (
    <PublicShell active="/about">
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
            사단법인 한국도시숲진흥협회의 설립취지, 조직 구성 및 정관 핵심 내용을 안내합니다.
          </p>
        </section>

        {/* 설립취지 및 기대효과 */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7 lg:col-span-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              PURPOSE &amp; VISION
            </p>
            <h2 className="mt-1.5 text-2xl font-bold text-sol-deep">설립 취지 및 목적</h2>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-sol-deep/90">
              <p>
                기후변화와 탄소중립이라는 시대적 과제 속에서 도시숲·생활숲·가로수 등 생활권
                산림자원은 탄소흡수원, 미세먼지 저감, 생물다양성 보전, 시민 건강 증진의 핵심
                기반으로 중요성이 날로 커지고 있습니다.
              </p>
              <p>
                사단법인 한국도시숲진흥협회는 <strong className="font-semibold text-sol-forest">나무의사,
                수목치료기술자, 숲해설가, 산림치유지도사, 유아숲지도사</strong> 등 산림 분야
                전문가들이 자발적으로 참여해 전문역량을 결집하고, 「도시숲 등의 조성 및 관리에
                관한 법률」에 따른 도시숲의 보전·관리, 전문인력 육성, 산림환경교육, 학술연구 및
                공공협력 사업을 수행하기 위해 설립되는 비영리 공익법인입니다.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-sol-mint bg-gradient-to-b from-sol-recess/70 to-sol-surface p-7 lg:col-span-5">
            <h3 className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              5대 기대 효과
            </h3>
            <ol className="mt-4 space-y-3 text-sm">
              {EXPECTED_EFFECTS.map((item, i) => (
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
            <p className="mt-1 text-sm text-sol-muted">
              총회와 이사회를 중심으로 민주적이고 투명한 의사결정 체계를 운영합니다.
            </p>
          </div>

          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7 sm:p-8">
            <div className="flex flex-col items-center text-center text-sm">
              <div className="w-60 rounded-full bg-sol-forest py-3 font-bold text-sol-surface shadow-sm">
                총회 (정회원)
              </div>
              <div className="h-6 w-0.5 bg-sol-mint" />
              <div className="flex flex-wrap justify-center gap-4">
                <div className="w-60 rounded-2xl border-2 border-sol-forest bg-sol-recess py-3 font-semibold text-sol-deep">
                  이사회 (회장·부회장·이사 10명)
                </div>
                <div className="w-44 rounded-2xl border border-sol-amber/40 bg-sol-sun-soft py-3 font-semibold text-sol-amber">
                  감사 (2명)
                </div>
              </div>
              <div className="h-6 w-0.5 bg-sol-mint" />
              <div className="flex flex-wrap justify-center gap-4">
                <div className="w-56 rounded-2xl border border-sol-border bg-sol-bg py-3 font-medium text-sol-deep">
                  사무국 (사무국장·직원)
                </div>
                <div className="w-56 rounded-2xl border border-sol-border bg-sol-bg py-3 font-medium text-sol-deep">
                  전문위원회 (수목·도시숲·교육)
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
                {ORG_UNITS.map((u) => (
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
                <dd className="mt-1 text-sol-deep">사단법인 한국도시숲진흥협회</dd>
              </div>
              <div className="py-3.5">
                <dt className="text-xs font-bold text-sol-forest">제3조 (주사무소 및 지부)</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  주사무소는 경기도에 두며, 필요 시 이사회 의결로 국내외 지부 설치 가능
                </dd>
              </div>
              <div className="py-3.5 last:pb-0">
                <dt className="text-xs font-bold text-sol-forest">비영리·투명 운영 원칙</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  회비·후원금·보조금·연구위탁 수입으로 재원을 조달하며, 잉여금은 회원에게
                  배분하지 않고 전액 목적사업에 사용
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
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  경기도 수원시 (설립 허가 완료 후 상세 도로명주소 공지)
                </dd>
              </div>
              <div className="py-3.5 last:pb-0">
                <dt className="text-xs font-bold text-sol-forest">협력 기관</dt>
                <dd className="mt-1 leading-relaxed text-sol-muted">
                  산림청, 지방자치단체, 공공기관, 학교, 연구기관 및 산림 관련 민간단체
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
