import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import AdminGovernanceManager from '@/components/AdminGovernanceManager';
import type {
  MeetingMinuteRow,
  MemberRegistryRow,
  OrgBylawRow,
  OrgOfficerRow,
} from '@/lib/npo-erp';

export const dynamic = 'force-dynamic';

export default async function AdminGovernancePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [
    { data: members },
    { data: officers },
    { data: meetings },
    { data: bylaws },
    { count: onlineApprovedCount },
  ] = await Promise.all([
    supabase
      .from('member_registry')
      .select('*')
      .order('status', { ascending: true })
      .order('joined_at', { ascending: false }),
    supabase
      .from('org_officers')
      .select('*')
      .order('status', { ascending: true })
      .order('sort_order', { ascending: true }),
    supabase
      .from('meeting_minutes')
      .select('*')
      .order('meeting_date', { ascending: false }),
    supabase
      .from('org_bylaws')
      .select('*')
      .order('is_current', { ascending: false })
      .order('enacted_date', { ascending: false }),
    supabase
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .neq('member_grade', 'pending'),
  ]);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <div>
          <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">
            법인 행정관리
          </h1>
          <p className="mt-1.5 text-[15px] text-[#555e59]">
            비영리민간단체 등록 대비 통합 회원명부(100인+), 임원 임기, 총회·이사회 회의록 및 정관·규정 이력을 관리합니다.
          </p>
        </div>
        <Link
          href="/intranet/admin"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
        >
          ← 관리자 홈으로
        </Link>
      </div>

      <AdminGovernanceManager
        members={(members ?? []) as MemberRegistryRow[]}
        officers={(officers ?? []) as OrgOfficerRow[]}
        meetings={(meetings ?? []) as MeetingMinuteRow[]}
        bylaws={(bylaws ?? []) as OrgBylawRow[]}
        onlineApprovedCount={onlineApprovedCount ?? 0}
      />
    </div>
  );
}
