import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createAdminClient, createClient, hasAdminEnv } from '@/lib/supabase-server';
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

  const reader = createAdminClient() ?? supabase;
  const { data: profileRows } = await reader
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  const emailById = new Map<string, string>();
  if (hasAdminEnv()) {
    try {
      const admin = createAdminClient();
      if (admin) {
        const { data: userList } = await admin.auth.admin.listUsers({ perPage: 300 });
        for (const u of userList?.users ?? []) {
          if (u.email) emailById.set(u.id, u.email);
        }
      }
    } catch {
      // ignore listUsers error
    }
  }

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            MEMBERS &amp; DIVISIONS
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">회원·분과·가입승인 관리</h1>
          <p className="mt-1 text-xs text-sol-muted">
            홈페이지 가입 신청 승인, 회원 등급(정·준·후원·명예), 5대 분과 배정, 연회비 납부 상태 및 임직원 권한을 관리합니다.
          </p>
        </div>
        <Link
          href="/intranet/admin"
          className="rounded-full border border-sol-border bg-sol-surface px-4 py-1.5 text-xs font-semibold text-sol-deep transition-colors hover:border-sol-forest hover:bg-sol-recess"
        >
          ← 관리자 홈으로
        </Link>
      </div>

      <AdminMembersDirectory
        members={members}
        currentUserId={user.id}
        membersTableReady={membersTableReady}
      />
    </div>
  );
}
