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
      <div className="border-b border-[#d8ddd9] pb-4">
        <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">관리자 홈</h1>
        <p className="mt-1.5 text-[15px] text-[#555e59]">
          교육·행사, 회원·분과, 법인 회계, 게시판 및 홈페이지 내용을 관리합니다.
        </p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] p-6 sm:col-span-2">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">법인 행정관리 (회원명부·임원·회의록·정관)</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              비영리민간단체 등록 대비 온라인+오프라인 100인+ 회원명부, 임원 임기, 총회·이사회 회의록 및 정관 이력 관리
            </p>
          </div>
          <Link
            href="/intranet/admin/governance"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28]"
          >
            법인 행정관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">교육·행사 접수 관리</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              교육·행사 공고 등록, 신청자 확정·취소 및 엑셀 호환 CSV 다운로드
            </p>
          </div>
          <Link
            href="/intranet/admin/events"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28]"
          >
            교육·행사 관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">회원·분과·가입승인 관리</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              가입 신청 승인, 정·준·후원·명예회원 등급, 5대 분과 및 연회비 관리
            </p>
          </div>
          <Link
            href="/intranet/admin/members"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28]"
          >
            회원·분과 관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">법인 회계 · 출납부 · 결산</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              회비·후원금·보조금 출납부, 전자결재 지출결의서 이관 및 연간 수지결산서 CSV/A4 출력
            </p>
          </div>
          <Link
            href="/intranet/admin/accounting"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-5 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
          >
            회계·예산 보기 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#1b4d35]/30 bg-[#edf4f0] p-6">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">공익활동 실적관리 (1년 실적서 · 등록 체크리스트)</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              교육·캠페인·연구·봉사 실적, 행사 원클릭 연동, 1년 실적서 CSV/A4 및 등록 구비서류 점검
            </p>
          </div>
          <Link
            href="/intranet/admin/activities"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143b28]"
          >
            공익활동 관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">동적 게시판 관리</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              공지사항·자료실·갤러리·분과 소식 등 게시판을 신설·편집·삭제합니다.
            </p>
          </div>
          <Link
            href="/intranet/admin/boards"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-5 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
          >
            동적 게시판 관리 →
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-[#d8ddd9] bg-white p-6">
          <div>
            <h2 className="text-[18px] font-bold text-[#222222]">홈페이지 내용·이미지 편집</h2>
            <p className="mt-1 text-[14px] text-[#555e59]">
              메인 화면, 협회소개, 주요사업, 회원 안내 및 공통 푸터의 문구와 이미지를 수정할 수 있습니다.
            </p>
          </div>
          <Link
            href="/intranet/admin/site"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#222222] bg-white px-5 text-[14px] font-semibold text-[#222222] transition-colors hover:bg-[#f6f7f6]"
          >
            홈페이지 내용·이미지 편집 →
          </Link>
        </div>
      </section>

      <AdminMemberManager
        members={members}
        currentUserId={user!.id}
        hasAdminKey={hasAdminKey}
      />

      <section className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6 sm:p-8">
        <h2 className="border-b border-[#d8ddd9] pb-3 text-[20px] font-bold text-[#222222]">
          홈페이지 공지사항 관리
        </h2>
        <form action={addNotice} className="mt-5 space-y-3">
          <input
            name="title"
            aria-label="공지 제목"
            required
            placeholder="공지 제목"
            className="min-h-[44px] w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2 text-[15px] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
          />
          <textarea
            name="content"
            aria-label="공지 내용"
            required
            rows={4}
            placeholder="공지 내용"
            className="w-full rounded-[6px] border border-[#d8ddd9] bg-white px-3.5 py-2.5 text-[15px] leading-[1.7] text-[#222222] focus:border-[#1b4d35] focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#143b28]"
          >
            공지 등록
          </button>
        </form>

        <ul className="mt-8 divide-y divide-[#d8ddd9] border-t border-[#d8ddd9] bg-white px-4 text-[15px]">
          {(notices ?? []).map((n) => (
            <li key={n.id} className="flex items-center justify-between gap-4 py-3.5">
              <div className="flex min-w-0 items-baseline gap-3">
                <span className="shrink-0 font-mono text-[14px] text-[#555e59] tabular-nums">
                  {formatDate(n.created_at)}
                </span>
                <span className="truncate font-medium text-[#222222]">{n.title}</span>
              </div>
              <form action={deleteNotice}>
                <input type="hidden" name="id" value={n.id} />
                <button
                  type="submit"
                  className="min-h-[44px] shrink-0 px-2 text-[14px] font-semibold text-[#9e2a2b] underline-offset-4 hover:underline"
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
