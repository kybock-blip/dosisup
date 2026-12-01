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
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-emerald-950">새 기안 작성</h1>
      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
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
