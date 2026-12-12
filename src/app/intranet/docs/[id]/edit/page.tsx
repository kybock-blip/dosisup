import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import NewDocumentForm from '@/components/NewDocumentForm';
import type { DocumentRow, Profile } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function EditDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const [{ data: docRow }, { data: profiles }] = await Promise.all([
    supabase
      .from('documents')
      .select('*, approval_lines(id, doc_id, step_order, approver_id, line_type, status, comment, acted_at)')
      .eq('id', id)
      .maybeSingle(),
    supabase.from('profiles').select('id, name, position, role').order('name'),
  ]);

  if (!docRow) notFound();

  const doc = docRow as unknown as DocumentRow;
  if (doc.author_id !== user.id || doc.status !== 'revision') {
    redirect(`/intranet/docs/${doc.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-[family-name:var(--font-display)] text-xs font-bold tracking-wider text-sol-forest uppercase">
            REVISION &amp; RESUBMIT
          </p>
          <h1 className="mt-1 text-2xl font-bold text-sol-deep">
            문서 수정 및 재상신 ({doc.doc_no})
          </h1>
        </div>
        <Link
          href={`/intranet/docs/${doc.id}`}
          className="text-xs font-semibold text-sol-forest hover:underline underline-offset-4"
        >
          ← 문서 보기로
        </Link>
      </div>

      <NewDocumentForm
        currentUserId={user.id}
        profiles={(profiles ?? []) as Profile[]}
        initialDoc={doc}
      />
    </div>
  );
}
