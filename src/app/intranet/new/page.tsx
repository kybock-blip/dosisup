import { createClient } from '@/lib/supabase-server';
import NewDocumentForm from '@/components/NewDocumentForm';
import type { Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function NewDocumentPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('id, name, position, role')
    .order('name');

  return (
    <div className="space-y-6">
      <div className="border-b border-[#d8ddd9] pb-4">
        <h1 className="text-[28px] leading-[1.3] font-bold text-[#222222]">새 기안 작성</h1>
      </div>
      {error && (
        <p role="alert" className="rounded-[4px] border border-[#9e2a2b]/30 bg-[#fbeaea] p-4 text-[15px] text-[#9e2a2b]">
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
