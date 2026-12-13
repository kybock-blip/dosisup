import { redirect } from 'next/navigation';
import PublicShell from '@/components/PublicShell';
import MyPageClient from '@/components/MyPageClient';
import { createClient } from '@/lib/supabase-server';
import type { EventRegistrationRow, FullProfile } from '@/lib/events-members';

export const dynamic = 'force-dynamic';

export default async function MyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/mypage');

  const [{ data: profileRow }, { data: regRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('event_registrations')
      .select('*, event:events(id, title, category, event_date, location)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
  ]);

  const raw = (profileRow ?? {}) as Partial<FullProfile>;
  const profile: FullProfile = {
    id: user.id,
    name: raw.name ?? user.email?.split('@')[0] ?? '회원',
    position: raw.position ?? '회원',
    role: raw.role ?? 'member',
    is_staff: Boolean(raw.is_staff),
    member_grade: raw.member_grade ?? 'pending',
    division: raw.division ?? '',
    specialty: raw.specialty ?? '',
    phone: raw.phone ?? '',
    fee_status: raw.fee_status ?? 'unpaid',
    approved_at: raw.approved_at ?? null,
    created_at: raw.created_at ?? new Date().toISOString(),
  };

  const registrations = (regRows ?? []) as unknown as EventRegistrationRow[];

  return (
    <PublicShell active="/mypage">
      <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 sm:py-12">
        <MyPageClient
          profile={profile}
          email={user.email ?? ''}
          registrations={registrations}
        />
      </main>
    </PublicShell>
  );
}
