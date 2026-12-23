import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase-server';
import AdminActivitiesManager from '@/components/AdminActivitiesManager';
import type { EventRow } from '@/lib/events-members';
import type { PublicActivityRow } from '@/lib/npo-erp';

export const dynamic = 'force-dynamic';

export default async function AdminActivitiesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: me } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (me?.role !== 'admin') redirect('/intranet');

  const [
    { data: activities },
    { data: events },
    { count: activeMemberCount },
    { count: activeOfficerCount },
    { count: meetingCount },
    { count: currentArticlesCount },
    { count: financeTxCount },
  ] = await Promise.all([
    supabase.from('public_activities').select('*').order('start_date', { ascending: false }),
    supabase
      .from('events')
      .select('id, title, category, apply_start, apply_end, location')
      .order('apply_start', { ascending: false })
      .limit(50),
    supabase
      .from('member_registry')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase
      .from('org_officers')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase.from('meeting_minutes').select('id', { count: 'exact', head: true }),
    supabase
      .from('org_bylaws')
      .select('id', { count: 'exact', head: true })
      .eq('doc_type', 'articles')
      .eq('is_current', true),
    supabase.from('finance_transactions').select('id', { count: 'exact', head: true }),
  ]);

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4 border-b border-[#d8ddd9] pb-4">
        <div>
          <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">
            공익활동 실적관리
          </h1>
          <p className="mt-1.5 text-[15px] text-[#555e59]">
            교육·캠페인·연구·봉사 공익활동 실적, 최근 1년 실적서(CSV/A4) 및 비영리민간단체 등록 구비서류 체크리스트를 관리합니다.
          </p>
        </div>
        <Link
          href="/intranet/admin"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] hover:border-[#1b4d35]"
        >
          ← 관리자 홈으로
        </Link>
      </div>

      <AdminActivitiesManager
        activities={(activities ?? []) as PublicActivityRow[]}
        events={
          (events ?? []) as Pick<
            EventRow,
            'id' | 'title' | 'category' | 'apply_start' | 'apply_end' | 'location'
          >[]
        }
        checklistStats={{
          activeMemberCount: activeMemberCount ?? 0,
          activeOfficerCount: activeOfficerCount ?? 0,
          meetingCount: meetingCount ?? 0,
          currentArticlesCount: currentArticlesCount ?? 0,
          financeTxCount: financeTxCount ?? 0,
        }}
      />
    </div>
  );
}
