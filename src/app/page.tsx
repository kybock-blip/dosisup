import Link from 'next/link';
import PublicShell from '@/components/PublicShell';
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
  { code: 'A1', label: '설립 근거', value: '도시숲법', desc: '비영리 공익 사단법인' },
  { code: 'A2', label: '전문 인력', value: '5대 분야', desc: '나무의사·수목치료·숲해설·산림치유·유아숲' },
  { code: 'A3', label: '운영 목표', value: '회원 50+', desc: '전문가 네트워크·분과 운영' },
  { code: 'A4', label: '투명 경영', value: '공익 환원', desc: '총회·이사회·회계감사 체계' },
];

const CORE_PROGRAMS = [
  {
    code: '01',
    category: 'NETWORK',
    title: '산림전문가 네트워크',
    desc: '나무의사·수목치료기술자·숲해설가 등 분야별 분과 구성 및 정기 교류',
  },
  {
    code: '02',
    category: 'RESEARCH',
    title: '생활권 수목·도시숲 조사연구',
    desc: '도시숲·가로수·생활권 수목 관리 현황 조사 및 정책 개선과제 도출',
  },
  {
    code: '03',
    category: 'TRAINING',
    title: '전문인력 역량강화 교육',
    desc: '수목 진단·안전 관리 기술 세미나, 보수교육 및 현장 사례 워크숍',
  },
  {
    code: '04',
    category: 'EDUCATION',
    title: '숲해설·시민 산림교육',
    desc: '시민·학생 대상 생태교육·체험 프로그램 및 교재·콘텐츠 개발',
  },
  {
    code: '05',
    category: 'CLIMATE',
    title: '기후변화·탄소중립 사업',
    desc: '도시숲 탄소흡수원 확대 및 기후적응 교육자료 발간·정책 제안',
  },
  {
    code: '06',
    category: 'COOPERATION',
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
      {/* 에디토리얼 매스트헤드 & 아카이브 인덱스 */}
      <section className="border-b-2 border-rule-strong bg-surface/80">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* 상단 메타데이터 바 */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule py-3 font-mono text-[11px] tracking-wider text-muted uppercase">
            <span>KUFPA · 사단법인 한국도시숲진흥협회</span>
            <span className="flex flex-wrap items-center gap-3">
              <span>기후위기 대응</span>
              <span aria-hidden="true">/</span>
              <span>탄소중립</span>
              <span aria-hidden="true">/</span>
              <span>생활권 산림복지</span>
            </span>
          </div>

          {/* 비대칭 스위스 그리드 히어로 */}
          <div className="grid lg:grid-cols-12">
            <div className="py-12 pr-0 lg:col-span-8 lg:border-r lg:border-rule lg:py-16 lg:pr-12">
              <p className="font-mono text-xs font-medium tracking-widest text-forest uppercase">
                00 / MISSION STATEMENT
              </p>
              <h1 className="mt-4 font-serif text-3xl leading-[1.3] font-bold tracking-tight text-ink sm:text-[40px]">
                산림 전문가의 역량으로
                <br />
                건강한 도시숲과 지속가능한 내일을 만듭니다
              </h1>
              <p className="mt-6 max-w-2xl text-[15px] leading-[1.8] text-muted">
                사단법인 한국도시숲진흥협회는 나무의사, 수목치료기술자, 숲해설가, 산림치유지도사,
                유아숲지도사 등 산림 분야 전문가들이 협력하여 도시숲·생활숲·가로수의 보전과
                산림복지 증진을 실현하는 비영리 공익법인입니다.
              </p>

              <div className="mt-9 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  className="border border-forest bg-forest px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-forest-hover"
                >
                  협회소개 보기
                </Link>
                <Link
                  href="/programs"
                  className="border border-ink bg-transparent px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-recess"
                >
                  주요사업 안내
                </Link>
                <Link
                  href="/membership"
                  className="border border-rule bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink"
                >
                  회원 참여·문의
                </Link>
              </div>
            </div>

            {/* 우측 기관 주요 현황 대장 (Ledger) */}
            <aside className="border-t border-rule py-8 lg:col-span-4 lg:border-t-0 lg:py-12 lg:pl-8">
              <div className="flex items-center justify-between border-b border-rule-strong pb-2.5">
                <span className="font-mono text-[11px] font-semibold tracking-wider text-ink uppercase">
                  INSTITUTION INDEX
                </span>
                <span className="font-mono text-[11px] text-muted">4 ITEMS</span>
              </div>
              <dl className="divide-y divide-rule">
                {HIGHLIGHTS.map((h) => (
                  <div key={h.label} className="grid grid-cols-12 items-baseline gap-2 py-4">
                    <dt className="col-span-4 font-mono text-[11px] text-muted">
                      <span className="mr-1.5 text-forest">{h.code}</span>
                      {h.label}
                    </dt>
                    <dd className="col-span-8">
                      <div className="font-serif text-base font-bold text-ink">{h.value}</div>
                      <div className="mt-0.5 text-xs text-muted">{h.desc}</div>
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-6xl space-y-20 px-5 pt-16 sm:px-8">
        {/* 01. 주요 목적사업 — 스위스 헤어라인 매트릭스 */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-rule-strong pb-4">
            <div>
              <p className="font-mono text-xs tracking-widest text-forest uppercase">
                01 / CORE PROGRAMS
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold text-ink">주요 목적사업</h2>
              <p className="mt-1 text-sm text-muted">
                정관 및 연간 사업계획에 따라 6대 핵심 공익사업을 추진합니다.
              </p>
            </div>
            <Link
              href="/programs"
              className="font-mono text-xs font-medium text-forest underline-offset-4 hover:underline"
            >
              VIEW ALL PROGRAMS →
            </Link>
          </div>

          <div className="grid border-b border-l border-rule sm:grid-cols-2 lg:grid-cols-3">
            {CORE_PROGRAMS.map((p) => (
              <div
                key={p.code}
                className="group flex flex-col justify-between border-t border-r border-rule bg-surface p-6 transition-colors hover:bg-paper"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-forest">{p.code}</span>
                    <span className="tracking-wider text-muted">{p.category}</span>
                  </div>
                  <h3 className="mt-4 font-serif text-lg font-bold text-ink">{p.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{p.desc}</p>
                </div>
                <div className="mt-6 h-[1px] w-8 bg-rule transition-all group-hover:w-14 group-hover:bg-forest" />
              </div>
            ))}
          </div>
        </section>

        {/* 02. 공지사항 + 법인 공개 아카이브 */}
        <section className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex items-end justify-between border-b-2 border-rule-strong pb-3">
              <div>
                <p className="font-mono text-xs tracking-widest text-forest uppercase">
                  02 / NOTICES
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-ink">공지사항</h2>
              </div>
              <Link
                href="/membership#notices"
                className="font-mono text-xs font-medium text-forest underline-offset-4 hover:underline"
              >
                ARCHIVE →
              </Link>
            </div>

            <div className="divide-y divide-rule border-b border-rule bg-surface">
              {notices.length === 0 ? (
                <p className="px-5 py-10 text-sm text-muted">
                  등록된 공지사항이 없습니다. (관리자 로그인 후 공지사항을 등록할 수 있습니다.)
                </p>
              ) : (
                notices.map((n) => (
                  <details key={n.id} className="group px-5 py-4 transition-colors open:bg-paper">
                    <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-4">
                        <span className="shrink-0 font-mono text-xs text-muted tabular-nums">
                          {formatDate(n.created_at)}
                        </span>
                        <span className="text-[15px] font-medium text-ink group-open:font-semibold group-open:text-forest">
                          {n.title}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className="shrink-0 font-mono text-xs text-muted group-open:hidden"
                      >
                        +
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden shrink-0 font-mono text-xs text-forest group-open:inline"
                      >
                        −
                      </span>
                    </summary>
                    <p className="mt-4 border-l-2 border-forest pl-4 whitespace-pre-wrap text-sm leading-relaxed text-muted">
                      {n.content}
                    </p>
                  </details>
                ))
              )}
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-4">
            <div className="border-t-2 border-forest border-r border-b border-l border-r-rule border-b-rule border-l-rule bg-forest-soft/60 p-6">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-forest uppercase">
                MEMBERSHIP
              </p>
              <h3 className="mt-1.5 font-serif text-lg font-bold text-ink">
                회원 가입 및 협력 문의
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">
                산림 분야 전문가(나무의사·수목치료기술자·숲해설가 등)와 도시숲 보전에 뜻을 함께하는
                분들의 참여를 기다립니다.
              </p>
              <Link
                href="/membership"
                className="mt-5 inline-block border border-forest bg-forest px-4 py-2 font-mono text-xs font-medium text-surface transition-colors hover:bg-forest-hover"
              >
                회원 안내 보기 →
              </Link>
            </div>

            <div className="border border-rule bg-surface p-6">
              <p className="font-mono text-[11px] font-semibold tracking-wider text-muted uppercase">
                GOVERNANCE & DISCLOSURE
              </p>
              <h3 className="mt-1.5 font-serif text-base font-bold text-ink">법인 운영 공개</h3>
              <ul className="mt-4 divide-y divide-rule text-sm">
                <li className="py-2.5 first:pt-0">
                  <Link
                    href="/about#org"
                    className="flex items-center justify-between text-ink transition-colors hover:text-forest"
                  >
                    <span>조직도 및 기구 안내</span>
                    <span className="font-mono text-xs text-muted">→</span>
                  </Link>
                </li>
                <li className="py-2.5">
                  <Link
                    href="/about#articles"
                    className="flex items-center justify-between text-ink transition-colors hover:text-forest"
                  >
                    <span>정관 주요 내용 및 비영리 원칙</span>
                    <span className="font-mono text-xs text-muted">→</span>
                  </Link>
                </li>
                <li className="py-2.5 last:pb-0">
                  <Link
                    href="/programs#roadmap"
                    className="flex items-center justify-between text-ink transition-colors hover:text-forest"
                  >
                    <span>2027~2029 중기 사업계획 로드맵</span>
                    <span className="font-mono text-xs text-muted">→</span>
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
