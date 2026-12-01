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
  { label: '설립 근거', value: '도시숲법', desc: '비영리 공익 사단법인' },
  { label: '전문 인력', value: '5대 분야', desc: '나무의사·수목치료·숲해설·산림치유·유아숲' },
  { label: '운영 목표', value: '회원 50+', desc: '전문가 네트워크·분과 운영' },
  { label: '투명 경영', value: '공익 환원', desc: '총회·이사회·회계감사 체계' },
];

const CORE_PROGRAMS = [
  { title: '산림전문가 네트워크', desc: '나무의사·수목치료기술자·숲해설가 등 분야별 분과 구성 및 정기 교류' },
  { title: '생활권 수목·도시숲 조사연구', desc: '도시숲·가로수·생활권 수목 관리 현황 조사 및 정책 개선과제 도출' },
  { title: '전문인력 역량강화 교육', desc: '수목 진단·안전 관리 기술 세미나, 보수교육 및 현장 사례 워크숍' },
  { title: '숲해설·시민 산림교육', desc: '시민·학생 대상 생태교육·체험 프로그램 및 교재·콘텐츠 개발' },
  { title: '기후변화·탄소중립 사업', desc: '도시숲 탄소흡수원 확대 및 기후적응 교육자료 발간·정책 제안' },
  { title: '공공협력 및 위탁사업', desc: '산림청·지자체·학교·기업 연계 자문, 컨설팅 및 공익 공모사업' },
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
      {/* 히어로 배너 */}
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-700 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-emerald-100">
            기후위기 대응 · 탄소중립 · 생활권 산림복지
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            산림 전문가의 역량으로
            <br className="hidden sm:inline" /> 건강한 도시숲과 지속가능한 내일을 만듭니다
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-50/90 sm:text-base">
            사단법인 한국도시숲진흥협회는 나무의사, 수목치료기술자, 숲해설가, 산림치유지도사,
            유아숲지도사 등 산림 분야 전문가들이 협력하여 도시숲·생활숲·가로수의 보전과
            산림복지 증진을 실현하는 비영리 공익법인입니다.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/about"
              className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-emerald-950 hover:bg-emerald-50"
            >
              협회소개 보기
            </Link>
            <Link
              href="/programs"
              className="rounded-md border border-white/40 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              주요사업 안내
            </Link>
            <Link
              href="/membership"
              className="rounded-md border border-white/40 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              회원 참여·문의
            </Link>
          </div>
        </div>
      </section>

      {/* 핵심 요약 지표 */}
      <section className="border-b border-stone-200 bg-white">
        <div className="mx-auto grid max-w-5xl grid-cols-2 divide-y divide-stone-100 px-4 py-6 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          {HIGHLIGHTS.map((h) => (
            <div key={h.label} className="px-4 py-2">
              <p className="text-xs text-stone-400">{h.label}</p>
              <p className="mt-1 text-lg font-bold text-emerald-900">{h.value}</p>
              <p className="mt-0.5 text-xs text-stone-600">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl space-y-14 px-4 py-12">
        {/* 주요 사업 6선 */}
        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-xl font-bold text-emerald-950">주요 목적사업</h2>
              <p className="mt-1 text-sm text-stone-500">
                정관 및 연간 사업계획에 따라 6대 핵심 공익사업을 추진합니다.
              </p>
            </div>
            <Link href="/programs" className="text-sm font-medium text-emerald-800 hover:underline">
              전체 보기 →
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_PROGRAMS.map((p, idx) => (
              <div key={p.title} className="rounded-xl border border-stone-200 bg-white p-5">
                <span className="text-xs font-bold text-emerald-700">0{idx + 1}</span>
                <h3 className="mt-1 font-semibold text-stone-900">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 공지사항 + 바로가기 */}
        <section className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-emerald-950">공지사항</h2>
              <Link href="/membership#notices" className="text-xs font-medium text-emerald-800 hover:underline">
                더보기 →
              </Link>
            </div>
            <div className="mt-3 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
              {notices.length === 0 ? (
                <p className="p-6 text-sm text-stone-500">
                  등록된 공지사항이 없습니다. (관리자 로그인 후 공지사항을 등록할 수 있습니다.)
                </p>
              ) : (
                notices.map((n) => (
                  <details key={n.id} className="group p-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                      <span className="font-medium text-stone-900 group-open:text-emerald-800">
                        {n.title}
                      </span>
                      <span className="shrink-0 text-xs text-stone-400">
                        {formatDate(n.created_at)}
                      </span>
                    </summary>
                    <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-600">
                      {n.content}
                    </p>
                  </details>
                ))
              )}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-5">
              <h3 className="font-bold text-emerald-950">회원 가입 및 협력 문의</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">
                산림 분야 전문가(나무의사·수목치료기술자·숲해설가 등)와 도시숲 보전에 뜻을 함께하는
                분들의 참여를 기다립니다.
              </p>
              <Link
                href="/membership"
                className="mt-4 inline-block rounded-md bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                회원 안내 보기
              </Link>
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-5">
              <h3 className="font-bold text-stone-900">법인 운영 공개</h3>
              <ul className="mt-2.5 space-y-2 text-sm text-stone-600">
                <li>
                  <Link href="/about#org" className="hover:text-emerald-800 hover:underline">
                    • 조직도 및 기구 안내 (총회·이사회·감사·사무국)
                  </Link>
                </li>
                <li>
                  <Link href="/about#articles" className="hover:text-emerald-800 hover:underline">
                    • 정관 주요 내용 및 비영리 운영원칙
                  </Link>
                </li>
                <li>
                  <Link href="/programs#roadmap" className="hover:text-emerald-800 hover:underline">
                    • 2027~2029 중기 사업계획 로드맵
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
