import Link from 'next/link';
import { createClient, hasSupabaseEnv } from '@/lib/supabase-server';
import { formatDate } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface NoticeItem {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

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
        .limit(6);
      notices = data ?? [];
    } catch {
      // 환경변수 미설정 초기 상태에서도 홈페이지는 정상 표시
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="text-lg font-bold text-emerald-900">
            사단법인 한국도시숲진흥협회
          </Link>
          <nav className="flex items-center gap-5 text-sm font-medium text-stone-700">
            <a href="#about" className="hover:text-emerald-700">협회소개</a>
            <a href="#programs" className="hover:text-emerald-700">주요사업</a>
            <a href="#notices" className="hover:text-emerald-700">공지사항</a>
            <Link
              href="/intranet"
              className="rounded-md bg-emerald-800 px-3 py-1.5 text-white hover:bg-emerald-700"
            >
              임직원 전자결재
            </Link>
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-br from-emerald-900 to-emerald-700 py-16 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <p className="text-sm font-medium text-emerald-200">
            Korea Urban Forest Promotion Association
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            도시와 숲이 공존하는 지속가능한 미래를 만듭니다
          </h1>
          <p className="mt-4 max-w-2xl text-emerald-50/90">
            사단법인 한국도시숲진흥협회는 기후위기 대응과 시민의 건강한 삶을 위해
            도시숲 조성·관리 연구, 정책 제언, 시민 참여 교육 사업을 수행합니다.
          </p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-5xl flex-1 space-y-14 px-4 py-12">
        <section id="about" className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-bold text-emerald-950">설립 목적</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              도시 열섬 완화, 미세먼지 저감, 생물다양성 증진을 위한 도시숲의 공익적 가치를
              확산하고, 민·관·학 협력을 통해 체계적인 도시숲 진흥 기반을 마련합니다.
            </p>
          </div>
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-bold text-emerald-950">투명한 법인 운영</h2>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              정관 및 이사회·총회 의결에 따라 공정하게 사업을 추진하며, 주요 공지 및
              사업 결과는 홈페이지를 통해 투명하게 공개합니다.
            </p>
          </div>
        </section>

        <section id="programs">
          <h2 className="text-xl font-bold text-emerald-950">주요 사업</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {[
              {
                title: '도시숲 정책·학술 연구',
                desc: '도시숲 조성 기준, 수목 관리 기술, 탄소흡수원 확대 방안 연구 및 세미나 개최',
              },
              {
                title: '녹지 조성·관리 지원',
                desc: '지자체·기업·지역사회 연계 도시숲, 학교숲, 생활정원 조성 자문 및 모니터링',
              },
              {
                title: '시민 교육·캠페인',
                desc: '도시숲 해설가 양성, 시민 나무심기 및 생태 보전 실천 프로그램 운영',
              },
            ].map((p) => (
              <div key={p.title} className="rounded-xl border border-stone-200 bg-white p-5">
                <h3 className="font-semibold text-emerald-900">{p.title}</h3>
                <p className="mt-2 text-sm text-stone-600">{p.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="notices">
          <h2 className="text-xl font-bold text-emerald-950">공지사항</h2>
          <div className="mt-4 divide-y divide-stone-200 rounded-xl border border-stone-200 bg-white">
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
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white py-8 text-xs text-stone-500">
        <div className="mx-auto flex max-w-5xl flex-col justify-between gap-2 px-4 sm:flex-row">
          <div>
            <p className="font-semibold text-stone-700">사단법인 한국도시숲진흥협회</p>
            <p className="mt-1">고유번호 / 주소 / 대표 연락처는 법인 설립 완료 후 업데이트하세요.</p>
          </div>
          <p>© {new Date().getFullYear()} 한국도시숲진흥협회. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
