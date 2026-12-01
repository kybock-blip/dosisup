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

export default async function MembershipPage() {
  let notices: NoticeItem[] = [];

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase
        .from('notices')
        .select('id, title, content, created_at')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(30);
      notices = data ?? [];
    } catch {
      // ignore
    }
  }

  return (
    <PublicShell active="/membership">
      <section className="border-b border-stone-200 bg-emerald-900 py-10 text-white">
        <div className="mx-auto max-w-5xl px-4">
          <p className="text-xs text-emerald-200">MEMBERSHIP & NOTICE</p>
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">회원 안내 및 공지사항</h1>
          <p className="mt-2 text-sm text-emerald-100">
            산림 분야 전문가와 시민의 참여를 통해 건강한 도시숲 생태계를 함께 만들어갑니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        {/* 회원 가입 안내 */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-bold text-emerald-950">회원 가입 대상</h2>
            <p className="mt-2 text-sm text-stone-600">
              협회의 설립 목적에 찬동하고 도시숲 보전·관리 및 산림복지 활동에 참여하고자 하는
              전문가 및 개인·단체
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-stone-700">
              <li>• 나무의사, 수목치료기술자, 수목진료 및 조경·산림 관련 전문가</li>
              <li>• 숲해설가, 산림치유지도사, 유아숲지도사 등 산림교육 전문가</li>
              <li>• 도시숲·기후변화·생태보전 분야 연구자, 교육자 및 일반 회원</li>
            </ul>
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-bold text-emerald-950">회원 활동 및 투명 운영</h2>
            <ul className="mt-3 space-y-2 text-sm text-stone-700">
              <li>• 분야별 전문 분과(수목관리·도시숲·산림교육) 참여 및 정기 교류</li>
              <li>• 전문인력 역량강화 세미나, 워크숍, 현장 조사·교육 프로그램 참여</li>
              <li>• 총회 의결권 및 협회 발간 연구·교육자료 공유</li>
              <li className="text-stone-500">
                ※ 회비 및 후원금은 전액 협회 목적사업에 사용되며 총회·감사를 통해 투명하게 공개됩니다.
              </li>
            </ul>
          </div>
        </section>

        {/* 공지사항 전체 */}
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
    </PublicShell>
  );
}
