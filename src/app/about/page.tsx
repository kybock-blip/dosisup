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
      <section className="border-b border-stone-200 bg-emerald-900 py-10 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <p className="text-xs text-emerald-200">ABOUT KUFPA</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">협회소개</h1>
          <p className="mt-2 text-sm text-emerald-100">
            사단법인 한국도시숲진흥협회의 설립취지, 조직 구성 및 정관 핵심 내용을 안내합니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        {/* 설립취지 */}
        <section className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-emerald-950">설립 취지 및 목적</h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-stone-700">
            <p>
              기후변화와 탄소중립이라는 시대적 과제 속에서 도시숲·생활숲·가로수 등 생활권
              산림자원은 탄소흡수원, 미세먼지 저감, 생물다양성 보전, 시민 건강 증진의 핵심
              기반으로 중요성이 날로 커지고 있습니다.
            </p>
            <p>
              사단법인 한국도시숲진흥협회는 <strong>나무의사, 수목치료기술자, 숲해설가,
              산림치유지도사, 유아숲지도사</strong> 등 산림 분야 전문가들이 자발적으로 참여해
              전문역량을 결집하고, 「도시숲 등의 조성 및 관리에 관한 법률」에 따른 도시숲의
              보전·관리, 전문인력 육성, 산림환경교육, 학술연구 및 공공협력 사업을 수행하기 위해
              설립되는 비영리 공익법인입니다.
            </p>
          </div>

          <h3 className="mt-6 text-sm font-bold text-emerald-900">5대 기대 효과</h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {EXPECTED_EFFECTS.map((item, i) => (
              <li key={i} className="rounded-lg bg-stone-50 px-3.5 py-2.5 text-sm text-stone-700">
                <span className="mr-2 font-bold text-emerald-800">{i + 1}.</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* 조직도 */}
        <section id="org" className="rounded-xl border border-stone-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-emerald-950">법인 조직 및 기구</h2>
          <p className="mt-1 text-sm text-stone-500">
            총회와 이사회를 중심으로 민주적이고 투명한 의사결정 체계를 운영합니다.
          </p>

          <div className="mt-6 flex flex-col items-center gap-3 text-center text-sm">
            <div className="w-56 rounded-lg border-2 border-emerald-800 bg-emerald-800 py-2.5 font-bold text-white">
              총회 (정회원)
            </div>
            <div className="h-4 w-0.5 bg-stone-300" />
            <div className="flex flex-wrap justify-center gap-4">
              <div className="w-56 rounded-lg border-2 border-emerald-700 bg-emerald-50 py-2.5 font-semibold text-emerald-950">
                이사회 (회장·부회장·이사 10명)
              </div>
              <div className="w-40 rounded-lg border border-stone-300 bg-stone-50 py-2.5 font-semibold text-stone-700">
                감사 (2명)
              </div>
            </div>
            <div className="h-4 w-0.5 bg-stone-300" />
            <div className="flex flex-wrap justify-center gap-4">
              <div className="w-52 rounded-lg border border-stone-300 bg-white py-2.5 font-medium text-stone-800">
                사무국 (사무국장·직원)
              </div>
              <div className="w-52 rounded-lg border border-stone-300 bg-white py-2.5 font-medium text-stone-800">
                전문위원회 (수목·도시숲·교육)
              </div>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-y border-stone-200 bg-stone-50 text-xs text-stone-500">
                <tr>
                  <th className="px-4 py-2.5">구분</th>
                  <th className="px-4 py-2.5">구성</th>
                  <th className="px-4 py-2.5">주요 역할</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {ORG_UNITS.map((u) => (
                  <tr key={u.name}>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-emerald-900">{u.name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-stone-700">{u.members}</td>
                    <td className="px-4 py-3 text-stone-600">{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 정관 요약 & 소재지 */}
        <section id="articles" className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-bold text-emerald-950">정관 주요 내용 (요약)</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-stone-800">제1조 (명칭)</dt>
                <dd className="text-stone-600">사단법인 한국도시숲진흥협회</dd>
              </div>
              <div>
                <dt className="font-semibold text-stone-800">제3조 (주사무소 및 지부)</dt>
                <dd className="text-stone-600">
                  주사무소는 경기도에 두며, 필요 시 이사회 의결로 국내외 지부 설치 가능
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-stone-800">비영리·투명 운영 원칙</dt>
                <dd className="text-stone-600">
                  회비·후원금·보조금·연구위탁 수입으로 재원을 조달하며, 잉여금은 회원에게
                  배분하지 않고 전액 목적사업에 사용
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-bold text-emerald-950">주사무소 안내</h2>
            <dl className="mt-4 space-y-3 text-sm text-stone-600">
              <div>
                <dt className="font-semibold text-stone-800">예정 소재지</dt>
                <dd>경기도 수원시 (설립 허가 완료 후 상세 도로명주소 공지)</dd>
              </div>
              <div>
                <dt className="font-semibold text-stone-800">협력 기관</dt>
                <dd>산림청, 지방자치단체, 공공기관, 학교, 연구기관 및 산림 관련 민간단체</dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
