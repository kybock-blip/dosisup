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
    detail: '나무의사·수목치료기술자·숲해설가 등 대상 수목관리·산림교육 세미나 및 워크숍',
    method: '전문가 강의, 현장 사례 공유 (관계 법령 및 자격 요건 준수 범위)',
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
  { code: 'Q1', q: '1분기', plan: '법인 설립 및 운영체계 정비, 회원 모집·분과 구성, 연간 세부계획 확정' },
  { code: 'Q2', q: '2분기', plan: '전문가 세미나 개최, 생활권 수목·도시숲 조사기획, 교육 콘텐츠 개발' },
  { code: 'Q3', q: '3분기', plan: '현장 조사·교육·시민참여 프로그램 운영, 공공협력 및 공모사업 추진' },
  { code: 'Q4', q: '4분기', plan: '사업성과 평가, 결과보고서 발간, 차년도 사업계획 및 예산 편성' },
];

const ROADMAP = [
  {
    year: '2027',
    goal: '설립 및 기반 구축',
    desc: '산림전문가 협력체계 구축, 회원 50명 및 분과 운영, 생활권 수목 조사·시민 산림교육 시범 추진',
  },
  {
    year: '2028',
    goal: '전문분야별 사업 안정화',
    desc: '도시숲·생활권 수목 조사 확대, 전문인력 교육 정례화, 지자체·학교 협력기관 확대',
  },
  {
    year: '2029',
    goal: '전국 단위 협력체계 확대',
    desc: '지역 네트워크 구축, 학술연구·정책 제안 고도화, 산림교육 콘텐츠 전국 확산',
  },
];

export default function ProgramsPage() {
  return (
    <PublicShell active="/programs">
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
            정관 제4조 목적사업 중 2027~2029년 사업계획에 따른 6대 중점 공익사업입니다.
          </p>
        </section>

        {/* 6대 중점 사업 */}
        <section>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            SIX CORE INITIATIVES
          </p>
          <h2 className="mt-1 text-2xl font-bold text-sol-deep">6대 중점 추진사업</h2>

          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {ANNUAL_PROGRAMS.map((p, idx) => (
              <div
                key={p.name}
                className="flex flex-col justify-between rounded-2xl border border-sol-border bg-sol-surface p-6 transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:border-sol-forest/60"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded-full bg-sol-recess px-3 py-0.5 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest">
                      사업 0{idx + 1}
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
          <p className="mt-4 text-xs text-sol-muted">
            ※ 모든 사업은 관계 법령이 허용하는 범위와 실제 인력·재원·자격 요건을 갖춘 범위 내에서 추진합니다.
          </p>
        </section>

        {/* 분기별 추진 일정 */}
        <section className="rounded-3xl border border-sol-border bg-sol-surface p-7">
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            ANNUAL SCHEDULE
          </p>
          <h2 className="mt-1 text-2xl font-bold text-sol-deep">연간 사업 추진 일정 (2027년)</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUARTERS.map((item) => (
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
            {ROADMAP.map((r, i) => (
              <div
                key={r.year}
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
          <p className="mt-4 text-xs text-sol-muted">
            ※ 2028~2029년 계획은 중기 방향(안)이며, 각 해당 연도에 별도 사업계획 및 예산으로 구체화합니다.
          </p>
        </section>
      </main>
    </PublicShell>
  );
}
