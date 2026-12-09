import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
import { KufpaLockup } from '@/components/KufpaLogo';
import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';
import { formatDate } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface NoticeItem {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

const HIGHLIGHTS = [
  { label: '설립 근거', value: '민법 제32조', desc: '산림청 소관 비영리 사단법인' },
  { label: '전문 인력', value: '5대 분야', desc: '나무의사·수목치료·숲해설·산림치유·유아숲' },
  { label: '운영 목표', value: '회원 50+', desc: '전문가 네트워크·분과 운영' },
  { label: '투명 경영', value: '공익 환원', desc: '총회·이사회·회계감사 체계' },
];

const CORE_PROGRAMS = [
  {
    code: '01',
    tag: 'NETWORK',
    title: '산림전문가 네트워크',
    desc: '나무의사·수목치료기술자·숲해설가 등 분야별 분과 구성 및 정기 교류',
  },
  {
    code: '02',
    tag: 'RESEARCH',
    title: '생활권 수목·도시숲 조사연구',
    desc: '도시숲·가로수·생활권 수목 관리 현황 조사 및 정책 개선과제 도출',
  },
  {
    code: '03',
    tag: 'TRAINING',
    title: '전문인력 역량강화 교육',
    desc: '수목관리·산림교육 기술 세미나, 역량강화 교육 및 현장 사례 워크숍 (관계 법령 허용 범위)',
  },
  {
    code: '04',
    tag: 'EDUCATION',
    title: '숲해설·시민 산림교육',
    desc: '시민·학생 대상 생태교육·체험 프로그램 및 교재·콘텐츠 개발',
  },
  {
    code: '05',
    tag: 'CLIMATE',
    title: '기후변화·탄소중립 사업',
    desc: '도시숲 탄소흡수원 확대 및 기후적응 교육자료 발간·정책 제안',
  },
  {
    code: '06',
    tag: 'COOPERATION',
    title: '공공협력 및 위탁사업',
    desc: '산림청·지자체·학교·기업 연계 자문, 컨설팅 및 공익 공모사업',
  },
];

export default async function HomePage() {
  let notices: NoticeItem[] = [];

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('notices')
        .select('id, title, content, created_at')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(5);
      notices = data ?? [];
    } catch {
      // 환경변수 미설정 초기 상태에서도 홈페이지는 정상 표시
    }
  }

  return (
    <PublicShell active="/">
      <main className="mx-auto w-full max-w-6xl space-y-16 px-5 pt-8 sm:px-8 sm:pt-10">
        {/* Eco Hero + Our Impact 통합 그리드 */}
        <section className="relative overflow-hidden rounded-[2rem] border border-sol-mint/50 bg-gradient-to-br from-sol-deep via-sol-forest to-[#3a7d5c] p-7 text-sol-surface shadow-[0_18px_48px_-24px_rgba(27,67,50,0.45)] sm:p-11">
          {/* 아르누보 유기적 곡선 + 태양광 아크 장식 */}
          <svg
            aria-hidden="true"
            viewBox="0 0 600 420"
            className="pointer-events-none absolute -top-12 -right-12 h-[380px] w-[520px] opacity-20"
            fill="none"
          >
            <circle cx="460" cy="95" r="56" stroke="#FFD60A" strokeWidth="1.5" />
            <circle cx="460" cy="95" r="96" stroke="#95D5B2" strokeWidth="1" strokeDasharray="4 6" />
            <path
              d="M120 400C220 260 340 185 560 140"
              stroke="#95D5B2"
              strokeWidth="1.5"
            />
            <path
              d="M210 410C290 290 390 230 580 210"
              stroke="#FFD60A"
              strokeWidth="1.2"
            />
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
                  기후위기 대응 · 탄소중립 · 생활권 산림복지
                </div>
              </div>

              <h1 className="mt-5 text-3xl leading-[1.24] font-bold tracking-tight text-sol-surface sm:text-[44px]">
                산림 전문가의 역량으로
                <br />
                건강한 도시숲과
                <span className="text-sol-sun"> 지속가능한 내일</span>을 만듭니다
              </h1>

              <p className="mt-5 max-w-xl text-[15px] leading-[1.75] text-sol-bg/90 sm:text-base">
                사단법인 한국도시숲진흥협회는 나무의사, 수목치료기술자, 숲해설가, 산림치유지도사,
                유아숲지도사 등 산림 분야 전문가들이 협력하여 도시숲·생활숲·가로수의 보전과
                산림복지 증진을 실현하기 위해 설립을 추진 중인 비영리 사단법인입니다.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="rounded-full bg-sol-sun px-6 py-2.5 text-sm font-bold text-sol-deep transition-all duration-[350ms] ease-[var(--ease-sol)] hover:-translate-y-0.5 hover:bg-[#ffe14a]"
                >
                  협회소개 보기
                </Link>
                <Link
                  href="/programs"
                  className="rounded-full border border-sol-mint/60 bg-sol-deep/30 px-5 py-2.5 text-sm font-medium text-sol-surface backdrop-blur-sm transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-surface/15"
                >
                  주요사업 안내
                </Link>
                <Link
                  href="/membership"
                  className="rounded-full border border-sol-surface/35 px-5 py-2.5 text-sm font-medium text-sol-bg transition-all duration-[350ms] ease-[var(--ease-sol)] hover:bg-sol-surface/10"
                >
                  회원 참여·문의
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
                    2027 설립 예정
                  </span>
                </div>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {HIGHLIGHTS.map((h) => (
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
              <h2 className="mt-1 text-2xl font-bold text-sol-deep sm:text-3xl">주요 목적사업</h2>
              <p className="mt-1.5 text-sm text-sol-muted">
                정관 제4조 목적사업 중 2027년 6대 중점 공익사업을 추진합니다.
              </p>
            </div>
            <Link
              href="/programs"
              className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-forest transition-all duration-[350ms] ease-[var(--ease-sol)] hover:border-sol-forest hover:bg-sol-recess"
            >
              전체 사업계획 보기 →
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_PROGRAMS.map((p) => (
              <div
                key={p.code}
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
                href="/membership#notices"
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
                notices.map((n) => (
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
                ))
              )}
            </div>
          </div>

          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-2xl border border-sol-mint bg-gradient-to-br from-sol-recess via-sol-surface to-sol-sun-soft/60 p-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sol-sun px-3 py-0.5 font-[family-name:var(--font-display)] text-[11px] font-bold text-sol-deep">
                JOIN US
              </span>
              <h3 className="mt-3 text-lg font-bold text-sol-deep">회원 가입 및 협력 문의</h3>
              <p className="mt-2 text-sm leading-relaxed text-sol-muted">
                산림 분야 전문가(나무의사·수목치료기술자·숲해설가 등)와 도시숲 보전에 뜻을 함께하는
                분들의 참여를 기다립니다.
              </p>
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
