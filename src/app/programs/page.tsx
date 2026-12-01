import PublicShell from '@/components/PublicShell';

const ANNUAL_PROGRAMS = [
  {
    name: '산림전문가 네트워크 구축',
    detail: '회원 50명 기반 산림 전문인력 교류 및 분야별 분과 구성',
    method: '정기회의, 수목관리·도시숲·산림교육 분과 운영',
  },
  {
    name: '생활권 수목·도시숲 조사연구',
    detail: '도시숲·가로수·생활권 수목 관리 현황 및 개선과제 조사·연구',
    method: '지자체·학교·공공기관 협력, 관련 자격·법령 준수',
  },
  {
    name: '산림 전문인력 역량강화',
    detail: '나무의사·수목치료기술자·숲해설가 대상 수목관리·산림교육 세미나 및 워크숍',
    method: '전문가 강의, 보수교육, 현장 사례 공유',
  },
  {
    name: '숲해설·시민 산림교육',
    detail: '시민·학생 대상 숲해설·생태교육 콘텐츠 개발 및 체험 프로그램 운영',
    method: '학교·지역기관 연계 교육 및 교재 보급',
  },
  {
    name: '기후변화·탄소중립 산림사업',
    detail: '산림의 탄소흡수·기후적응 관련 교육자료 개발 및 정책 제안',
    method: '전문가 자문, 자료 발간 및 학술활동',
  },
  {
    name: '공공협력 및 위탁·공모사업',
    detail: '국가·지자체·공공기관·학교·기업 대상 도시숲 조사·자문·컨설팅 발굴',
    method: '공모·위탁사업 참여 및 민관 협력 추진',
  },
];

const QUARTERS = [
  { q: '1분기', plan: '법인 설립 및 운영체계 정비, 회원 모집·분과 구성, 연간 세부계획 확정' },
  { q: '2분기', plan: '전문가 세미나 개최, 생활권 수목·도시숲 조사기획, 교육 콘텐츠 개발' },
  { q: '3분기', plan: '현장 조사·교육·시민참여 프로그램 운영, 공공협력 및 공모사업 추진' },
  { q: '4분기', plan: '사업성과 평가, 결과보고서 발간, 차년도 사업계획 및 예산 편성' },
];

const ROADMAP = [
  {
    year: '2027년',
    goal: '설립 및 기반 구축',
    desc: '산림전문가 협력체계 구축, 회원 50명 및 분과 운영, 생활권 수목 조사·시민 산림교육 시범 추진',
  },
  {
    year: '2028년',
    goal: '전문분야별 사업 안정화',
    desc: '도시숲·생활권 수목 조사 확대, 전문인력 교육 정례화, 지자체·학교 협력기관 확대',
  },
  {
    year: '2029년',
    goal: '전국 단위 협력체계 확대',
    desc: '지역 네트워크 구축, 학술연구·정책 제안 고도화, 산림교육 콘텐츠 전국 확산',
  },
];

export default function ProgramsPage() {
  return (
    <PublicShell active="/programs">
      <section className="border-b border-stone-200 bg-emerald-900 py-10 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <p className="text-xs text-emerald-200">PROGRAMS & ROADMAP</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">주요사업 안내</h1>
          <p className="mt-2 text-sm text-emerald-100">
            정관 제4조 목적사업과 2027~2029년 사업계획에 따른 핵심 공익사업입니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        {/* 6대 중점 사업 */}
        <section>
          <h2 className="text-xl font-bold text-emerald-950">6대 중점 추진사업</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {ANNUAL_PROGRAMS.map((p, idx) => (
              <div key={p.name} className="rounded-xl border border-stone-200 bg-white p-5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-900">
                    사업 0{idx + 1}
                  </span>
                  <h3 className="font-bold text-stone-900">{p.name}</h3>
                </div>
                <p className="mt-3 text-sm text-stone-700">{p.detail}</p>
                <p className="mt-2 text-xs text-stone-500">추진 방법: {p.method}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 분기별 추진 일정 */}
        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="text-xl font-bold text-emerald-950">연간 사업 추진 일정 (2027년)</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {QUARTERS.map((item) => (
              <div key={item.q} className="rounded-lg border border-stone-200 bg-stone-50 p-4">
                <span className="text-xs font-bold text-emerald-800">{item.q}</span>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{item.plan}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 중기 로드맵 */}
        <section id="roadmap">
          <h2 className="text-xl font-bold text-emerald-950">2027~2029 중기 발전 로드맵</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {ROADMAP.map((r) => (
              <div key={r.year} className="rounded-xl border border-emerald-200 bg-white p-5">
                <p className="text-xs font-bold text-emerald-700">{r.year}</p>
                <h3 className="mt-1 text-base font-bold text-emerald-950">{r.goal}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{r.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
