import { createClient } from '@/lib/supabase-server';
import NewDocumentForm from '@/components/NewDocumentForm';
import type { Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function NewDocumentPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, name, position, role')
    .order('name');

  return (
    <div className="space-y-6">
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
          NEW APPROVAL DRAFT
        </p>
        <h1 className="mt-1 text-2xl font-bold text-sol-deep">새 기안 작성</h1>
      </div>
      {error && (
        <p role="alert" className="rounded-2xl border border-sol-crimson/30 bg-sol-crimson-soft p-3.5 text-sm text-sol-crimson">
          임직원 목록 조회 오류: {error.message}
        </p>
      )}
      <NewDocumentForm
        currentUserId={user!.id}
        profiles={(profiles ?? []) as Profile[]}
      />
    </div>
  );
}
