import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient, fetchUserEmailMap } from '@/lib/supabase-server';
import AdminMembersDirectory, { type DirectoryMember } from '@/components/AdminMembersDirectory';
import type { FullProfile } from '@/lib/events-members';

export const dynamic = 'force-dynamic';

export default async function AdminMembersDirectoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [{ data: profileRows }, emailById] = await Promise.all([
    supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    fetchUserEmailMap(300),
  ]);

  const rawRows = (profileRows ?? []) as Array<Partial<FullProfile> & { id: string; name: string }>;
  const membersTableReady =
    rawRows.length === 0 || Object.prototype.hasOwnProperty.call(rawRows[0], 'member_grade');

  const members: DirectoryMember[] = rawRows.map((r) => ({
    id: r.id,
    name: r.name,
    position: r.position ?? '회원',
    role: r.role ?? 'member',
    is_staff: r.is_staff ?? true,
    member_grade: r.member_grade ?? 'regular',
    division: r.division ?? '',
    specialty: r.specialty ?? '',
    phone: r.phone ?? '',
    fee_status: r.fee_status ?? 'unpaid',
    approved_at: r.approved_at ?? null,
    created_at: r.created_at ?? new Date().toISOString(),
    email: emailById.get(r.id),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <div>
          <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">회원·분과·가입승인 관리</h1>
          <p className="mt-1.5 text-[15px] text-[#555e59]">
            홈페이지 가입 신청 승인, 회원 등급(정·준·후원·명예), 5대 분과 배정, 연회비 납부 상태 및 임직원 권한을 관리합니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/intranet/admin/governance"
            className="inline-flex min-h-[44px] items-center rounded-[6px] bg-[#1b4d35] px-4 text-[14px] font-semibold text-white hover:bg-[#143b28]"
          >
            법인 행정·100인 명부 →
          </Link>
          <Link
            href="/intranet/admin"
            className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
          >
            ← 관리자 홈으로
          </Link>
        </div>
      </div>

      <AdminMembersDirectory
        members={members}
        currentUserId={user.id}
        membersTableReady={membersTableReady}
      />
    </div>
  );
}
