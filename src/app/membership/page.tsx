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
            <h2 className="mt-1 text-xl font-bold text-sol-deep">회원 구분 및 자격</h2>
            <p className="mt-2.5 text-sm leading-relaxed text-sol-muted">
              정관 제5조·제6조에 따라 협회의 목적에 찬동하는 개인 및 단체를 4종으로 구분합니다.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-sol-deep/90">
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>
                  <strong className="font-semibold text-sol-deep">정회원</strong>: 전문정회원(나무의사·수목치료기술자·숲해설가·유아숲지도사·산림치유지도사 및 관련 전문가)과 일반정회원(협회 목적에 찬성하는 개인·단체)
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>
                  <strong className="font-semibold text-sol-deep">준회원</strong>: 협회의 목적에 찬성하고 사업에 참여하고자 하는 개인·단체 (이사회 인정)
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>
                  <strong className="font-semibold text-sol-deep">특별회원</strong>: 협회 발전을 위해 재정적·기술적·행정적으로 협력하거나 후원하는 개인·단체 (이사회 인정)
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-forest" />
                <span>
                  <strong className="font-semibold text-sol-deep">명예회원</strong>: 도시숲·산림환경·수목관리·산림교육 또는 협회 발전에 현저한 공로가 있어 이사회 의결로 추대된 자
                </span>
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
                <span>총회 의결권·선거권 및 피선거권 행사 (정회원 한정, 정관 제8·10·25조)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sol-sun" />
                <span>협회 발간 연구·교육자료 공유 및 운영 건의·정보 열람</span>
              </li>
            </ul>
            <p className="mt-5 rounded-2xl border border-sol-border bg-sol-bg px-4 py-3 text-xs leading-relaxed text-sol-deep">
              가입 절차 및 문의: 가입신청서 제출 후 이사회 승인을 거쳐 확정됩니다(정관 제9조). 상세 신청 양식과 공식 연락처는 법인 설립 허가 완료 후 공지사항을 통해 안내합니다.
            </p>
            <p className="mt-3 rounded-2xl border border-sol-amber/25 bg-sol-sun-soft px-4 py-3 text-xs leading-relaxed text-sol-deep">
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
