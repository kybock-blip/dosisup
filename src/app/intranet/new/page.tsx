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
      <div className="border-b-2 border-rule-strong pb-3">
        <p className="font-mono text-[11px] tracking-wider text-forest uppercase">
          NEW APPROVAL DRAFT
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold text-ink">새 기안 작성</h1>
      </div>
      {error && (
        <p role="alert" className="border-l-2 border-crimson bg-crimson-soft p-3 text-sm text-crimson">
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
