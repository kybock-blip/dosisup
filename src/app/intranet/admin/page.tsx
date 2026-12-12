import { redirect } from 'next/navigation';
import Link from 'next/link';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createClient, fetchUserEmailMap, hasAdminEnv } from '@/lib/supabase-server';
import AdminMemberManager, { type MemberRow } from '@/components/AdminMemberManager';
import { formatDate, type Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: me } = await supabase.from('profiles').select('role').eq('id', user!.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [profilesRes, { data: notices }, emailById] = await Promise.all([
    supabase.from('profiles').select('id, name, position, role, is_staff').order('name'),
    supabase.from('notices').select('id, title, created_at').order('created_at', { ascending: false }),
    fetchUserEmailMap(200),
  ]);

  let profileRows = profilesRes.data as Array<Profile & { is_staff?: boolean }> | null;
  if (profilesRes.error?.message.includes('is_staff')) {
    const fallback = await supabase.from('profiles').select('id, name, position, role').order('name');
    profileRows = fallback.data as Array<Profile & { is_staff?: boolean }> | null;
  }

  const hasAdminKey = hasAdminEnv();
  const members: MemberRow[] = (profileRows ?? [])
    .filter((p) => p.is_staff !== false || p.role === 'admin')
    .map((p) => ({
      id: p.id,
      name: p.name,
      position: p.position,
      role: p.role,
      email: emailById.get(p.id),
    }));

  async function addNotice(formData: FormData) {
    'use server';
    const meAdmin = await requireAdmin();
    if (!meAdmin) return;
    await meAdmin.supabase.from('notices').insert({
      title: String(formData.get('title') ?? ''),
      content: String(formData.get('content') ?? ''),
      author_id: meAdmin.userId,
      is_public: true,
    });
    revalidatePath('/');
    revalidatePath('/intranet/admin');
  }

  async function deleteNotice(formData: FormData) {
    'use server';
    const meAdmin = await requireAdmin();
    if (!meAdmin) return;
    await meAdmin.supabase.from('notices').delete().eq('id', String(formData.get('id')));
    revalidatePath('/');
    revalidatePath('/intranet/admin');
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sol-mint bg-gradient-to-r from-sol-sun-soft/60 via-sol-surface to-sol-recess/80 p-6">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              EVENTS &amp; TRAINING
            </p>
            <h2 className="mt-1 text-lg font-bold text-sol-deep">교육·행사 접수 관리</h2>
            <p className="mt-1 text-xs text-sol-muted">
              교육·행사 공고 등록, 신청자 확정·취소 및 엑셀 호환 CSV 다운로드
            </p>
          </div>
          <Link
            href="/intranet/admin/events"
            className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
          >
            교육·행사 관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sol-mint bg-gradient-to-r from-sol-recess/80 via-sol-surface to-sol-sun-soft/50 p-6">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              MEMBERS &amp; DIVISIONS
            </p>
            <h2 className="mt-1 text-lg font-bold text-sol-deep">회원·분과·가입승인 관리</h2>
            <p className="mt-1 text-xs text-sol-muted">
              가입 신청 승인, 정·준·후원·명예회원 등급, 5대 분과 및 연회비 관리
            </p>
          </div>
          <Link
            href="/intranet/admin/members"
            className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
          >
            회원·분과 관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sol-mint bg-gradient-to-r from-sol-recess/80 via-sol-surface to-sol-sun-soft/50 p-6 sm:col-span-2">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
              ACCOUNTING &amp; BUDGET
            </p>
            <h2 className="mt-1 text-lg font-bold text-sol-deep">법인 회계 · 사업비 집행 요약</h2>
            <p className="mt-1 text-xs text-sol-muted">
              연도별 예산 편성과 승인 완료된 지출결의서의 사업 카테고리별 집행액·잔액·집행률 집계
            </p>
          </div>
          <Link
            href="/intranet/admin/accounting"
            className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
          >
            회계·예산 보기 →
          </Link>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sol-mint bg-gradient-to-r from-sol-sun-soft/60 via-sol-surface to-sol-recess/80 p-6">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            DYNAMIC BOARDS
          </p>
          <h2 className="mt-1 text-lg font-bold text-sol-deep">동적 게시판 관리</h2>
          <p className="mt-1 text-xs text-sol-muted">
            공지사항·자료실·갤러리·분과 소식 등 홈페이지를 통해 노출되는 게시판을 신설·편집·삭제할 수 있습니다.
          </p>
        </div>
        <Link
          href="/intranet/admin/boards"
          className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
        >
          동적 게시판 관리 →
        </Link>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-sol-mint bg-gradient-to-r from-sol-recess/80 via-sol-surface to-sol-sun-soft/50 p-6">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            SITE CMS
          </p>
          <h2 className="mt-1 text-lg font-bold text-sol-deep">홈페이지 내용·이미지 편집</h2>
          <p className="mt-1 text-xs text-sol-muted">
            메인 화면, 협회소개, 주요사업, 회원 안내 및 공통 푸터의 문구와 이미지를 직접 수정할 수 있습니다.
          </p>
        </div>
        <Link
          href="/intranet/admin/site"
          className="rounded-full bg-sol-forest px-5 py-2 text-xs font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
        >
          홈페이지 내용·이미지 편집 →
        </Link>
      </section>

      <AdminMemberManager
        members={members}
        currentUserId={user!.id}
        hasAdminKey={hasAdminKey}
      />

      <section className="rounded-3xl border border-sol-border bg-sol-surface p-6 sm:p-8">
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          PUBLIC NOTICES
        </p>
        <h2 className="mt-1 text-xl font-bold text-sol-deep">홈페이지 공지사항 관리</h2>
        <form action={addNotice} className="mt-5 space-y-3">
          <input
            name="title"
            aria-label="공지 제목"
            required
            placeholder="공지 제목"
            className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
          />
          <textarea
            name="content"
            aria-label="공지 내용"
            required
            rows={4}
            placeholder="공지 내용"
            className="w-full rounded-xl border border-sol-border bg-sol-bg px-3.5 py-2.5 text-sm text-sol-deep focus:border-sol-forest focus:bg-sol-surface focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-sol-forest px-5 py-2 text-sm font-semibold text-sol-surface transition-colors hover:bg-sol-deep"
          >
            공지 등록
          </button>
        </form>

        <ul className="mt-8 divide-y divide-sol-border border-t border-sol-border text-sm">
          {(notices ?? []).map((n) => (
            <li key={n.id} className="flex items-center justify-between gap-4 py-3">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-sol-muted tabular-nums">
                  {formatDate(n.created_at)}
                </span>
                <span className="font-medium text-sol-deep">{n.title}</span>
              </div>
              <form action={deleteNotice}>
                <input type="hidden" name="id" value={n.id} />
                <button
                  type="submit"
                  className="text-xs font-semibold text-sol-crimson underline-offset-4 hover:underline"
                >
                  삭제
                </button>
              </form>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
