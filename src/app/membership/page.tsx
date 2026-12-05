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
      <main className="mx-auto max-w-6xl space-y-14 px-5 pt-8 sm:px-8 sm:pt-10">
        <section className="relative overflow-hidden rounded-[2rem] border border-sol-mint/70 bg-gradient-to-r from-sol-recess via-sol-surface to-sol-sun-soft/65 p-7 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-sol-surface px-3 py-1 font-[family-name:var(--font-display)] text-xs font-bold text-sol-forest ring-1 ring-sol-border">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-sol-sun" />
            MEMBERSHIP &amp; NOTICES
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-sol-deep sm:text-4xl">
            회원 안내 및 공지사항
          </h1>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-sol-muted">
            산림 분야 전문가와 시민의 참여를 통해 건강한 도시숲 생태계를 함께 만들어갑니다.
          </p>
        </section>

        {/* 회원 가입 안내 */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-sol-border bg-sol-surface p-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ELIGIBILITY
            </p>
            <h2 className="mt-1 text-xl font-bold text-sol-deep">회원 가입 대상</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-sol-muted">
              협회의 설립 목적에 찬동하고 도시숲 보전·관리 및 산림복지 활동에 참여하고자 하는
              전문가 및 개인·단체
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-sol-deep/90">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>나무의사, 수목치료기술자, 수목진료 및 조경·산림 관련 전문가</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>숲해설가, 산림치유지도사, 유아숲지도사 등 산림교육 전문가</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>도시숲·기후변화·생태보전 분야 연구자, 교육자 및 일반 회원</span>
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-sol-mint bg-sol-surface p-7">
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ACTIVITIES &amp; TRANSPARENCY
            </p>
            <h2 className="mt-1 text-xl font-bold text-sol-deep">회원 활동 및 투명 운영</h2>
            <ul className="mt-5 space-y-2.5 text-sm text-sol-deep/90">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-sun" />
                <span>분야별 전문 분과(수목관리·도시숲·산림교육) 참여 및 정기 교류</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-sun" />
                <span>전문인력 역량강화 세미나, 워크숍, 현장 조사·교육 프로그램 참여</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-sun" />
                <span>총회 의결권 및 협회 발간 연구·교육자료 공유</span>
              </li>
            </ul>
            <p className="mt-5 rounded-2xl border border-sol-amber/25 bg-sol-sun-soft px-4 py-3 text-xs leading-relaxed text-sol-deep">
              회비 및 후원금은 전액 협회 목적사업에 사용되며 총회·감사를 통해 투명하게 공개됩니다.
            </p>
          </div>
        </section>

        {/* 공지사항 전체 */}
        <section id="notices">
          <div className="flex items-end justify-between">
            <div>
              <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
                PUBLIC ARCHIVE
              </p>
              <h2 className="mt-1 text-2xl font-bold text-sol-deep">공지사항</h2>
            </div>
            <span className="rounded-full bg-sol-recess px-3 py-0.5 font-mono text-xs font-semibold text-sol-forest tabular-nums">
              총 {notices.length}건
            </span>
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
        </section>
      </main>
    </PublicShell>
  );
}
