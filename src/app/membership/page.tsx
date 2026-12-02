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
      <section className="border-b-2 border-rule-strong bg-surface/80 py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="font-mono text-xs tracking-widest text-forest uppercase">
            03 / MEMBERSHIP &amp; NOTICES
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            회원 안내 및 공지사항
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
            산림 분야 전문가와 시민의 참여를 통해 건강한 도시숲 생태계를 함께 만들어갑니다.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-20 px-5 pt-14 sm:px-8">
        {/* 회원 가입 안내 */}
        <section className="grid border-b border-l border-rule md:grid-cols-2">
          <div className="border-t-2 border-t-forest border-r border-r-rule bg-surface p-7">
            <p className="font-mono text-[11px] tracking-wider text-forest uppercase">
              ELIGIBILITY
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-ink">회원 가입 대상</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              협회의 설립 목적에 찬동하고 도시숲 보전·관리 및 산림복지 활동에 참여하고자 하는
              전문가 및 개인·단체
            </p>
            <ul className="mt-5 divide-y divide-rule text-sm text-ink/90">
              <li className="py-2.5 first:pt-0">
                나무의사, 수목치료기술자, 수목진료 및 조경·산림 관련 전문가
              </li>
              <li className="py-2.5">
                숲해설가, 산림치유지도사, 유아숲지도사 등 산림교육 전문가
              </li>
              <li className="py-2.5 last:pb-0">
                도시숲·기후변화·생태보전 분야 연구자, 교육자 및 일반 회원
              </li>
            </ul>
          </div>

          <div className="border-t-2 border-t-ink border-r border-r-rule bg-surface p-7">
            <p className="font-mono text-[11px] tracking-wider text-muted uppercase">
              ACTIVITIES &amp; TRANSPARENCY
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-ink">회원 활동 및 투명 운영</h2>
            <ul className="mt-5 divide-y divide-rule text-sm text-ink/90">
              <li className="py-2.5 first:pt-0">
                분야별 전문 분과(수목관리·도시숲·산림교육) 참여 및 정기 교류
              </li>
              <li className="py-2.5">
                전문인력 역량강화 세미나, 워크숍, 현장 조사·교육 프로그램 참여
              </li>
              <li className="py-2.5">
                총회 의결권 및 협회 발간 연구·교육자료 공유
              </li>
            </ul>
            <p className="mt-5 border-l-2 border-forest bg-forest-soft/50 px-4 py-3 text-xs leading-relaxed text-ink">
              회비 및 후원금은 전액 협회 목적사업에 사용되며 총회·감사를 통해 투명하게 공개됩니다.
            </p>
          </div>
        </section>

        {/* 공지사항 전체 */}
        <section id="notices">
          <div className="flex items-end justify-between border-b-2 border-rule-strong pb-3">
            <div>
              <p className="font-mono text-[11px] tracking-wider text-forest uppercase">
                ARCHIVE · PUBLIC NOTICES
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-ink">공지사항</h2>
            </div>
            <span className="font-mono text-xs text-muted tabular-nums">
              TOTAL {notices.length}
            </span>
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
        </section>
      </main>
    </PublicShell>
  );
}
