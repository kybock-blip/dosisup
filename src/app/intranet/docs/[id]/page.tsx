import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase-server';
import ApprovalActions from '@/components/ApprovalActions';
import { OfficialDocSheet } from '@/components/intranet/OfficialDocSheet';
import { DocAuxPanels, type ResolvedDocAttachment } from '@/components/intranet/DocAuxPanels';
import {
  STATUS_BADGE,
  STATUS_LABEL,
  sanitizeDocAttachments,
  type ApprovalLog,
  type DocAttachment,
  type DocumentRow,
} from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DocumentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [{ data }, { data: profileRows }, { data: logRows }] = await Promise.all([
    supabase
      .from('documents')
      .select(
        '*, author:profiles!documents_author_id_fkey(name, position), approval_lines(*, approver:profiles!approval_lines_approver_id_fkey(name, position))',
      )
      .eq('id', id)
      .single(),
    supabase.from('profiles').select('id, name, position, role'),
    supabase
      .from('approval_logs')
      .select('id, doc_id, actor_id, action, comment, created_at')
      .eq('doc_id', id)
      .order('created_at', { ascending: true }),
  ]);

  if (!data) notFound();

  const profileMap = new Map<string, { name: string; position: string }>();
  for (const pr of profileRows ?? []) {
    profileMap.set(pr.id, { name: pr.name, position: pr.position });
  }

  const doc = data as unknown as DocumentRow;
  const lines = [...(doc.approval_lines ?? [])].sort((a, b) => a.step_order - b.step_order);
  const canProcessStatus = doc.status === 'pending' || doc.status === 'hold';
  const currentWaiting = canProcessStatus
    ? lines.find((l) => l.status === 'waiting' || l.status === 'hold') ?? null
    : null;
  const canAct = Boolean(currentWaiting && currentWaiting.approver_id === user!.id);
  const canDelegate = Boolean(
    currentWaiting && currentWaiting.approver_id !== user!.id && doc.author_id !== user!.id,
  );
  const canEditRevision = doc.status === 'revision' && doc.author_id === user!.id;
  const meProfile = (profileRows ?? []).find((pr) => pr.id === user!.id) as
    | { id: string; name: string; position: string; role?: string }
    | undefined;
  const isUnactedAuthor =
    doc.author_id === user!.id &&
    doc.status === 'pending' &&
    lines.every((l) => l.status === 'waiting');
  const canDelete = meProfile?.role === 'admin' || isUnactedAuthor;

  const rawAttachments = sanitizeDocAttachments(doc.attachments);
  const attachmentList: DocAttachment[] =
    rawAttachments.length > 0
      ? rawAttachments
      : doc.attachment_path
      ? [{ name: doc.attachment_name ?? '첨부파일', path: doc.attachment_path }]
      : [];

  const resolvedAttachments: ResolvedDocAttachment[] = await Promise.all(
    attachmentList.map(async (att) => {
      if (att.url) return { ...att, href: att.url, isExternal: true };
      if (att.path) {
        const { data: signed } = await supabase.storage
          .from('attachments')
          .createSignedUrl(att.path, 3600);
        return { ...att, href: signed?.signedUrl ?? null, isExternal: false };
      }
      return { ...att, href: null, isExternal: false };
    }),
  );

  const references = (doc.reference_ids ?? [])
    .map((rid) => profileMap.get(rid))
    .filter((v): v is { name: string; position: string } => Boolean(v));

  const logs: ApprovalLog[] = ((logRows ?? []) as ApprovalLog[]).map((log) => ({
    ...log,
    actor: log.actor_id ? profileMap.get(log.actor_id) ?? null : null,
  }));

  return (
    <div className="space-y-5">
      <div className="no-print flex items-center justify-between gap-3">
        <Link
          href="/intranet"
          className="inline-flex min-h-[44px] items-center rounded-[6px] border border-[#d8ddd9] bg-white px-4 text-[14px] font-semibold text-[#222222] transition-colors hover:border-[#1b4d35]"
        >
          ← 결재함으로
        </Link>
        <span className={`rounded-[4px] px-3 py-1 text-[14px] font-semibold ${STATUS_BADGE[doc.status]}`}>
          {STATUS_LABEL[doc.status]}
        </span>
      </div>

      <ApprovalActions
        docId={doc.id}
        docLabel={`${doc.doc_no} "${doc.title}"`}
        canAct={canAct}
        currentLineType={currentWaiting?.line_type ?? 'approve'}
        canDelegate={canDelegate}
        canEditRevision={canEditRevision}
        canDelete={canDelete}
      />

      <div className="overflow-x-auto pb-1 print:overflow-visible print:pb-0">
        <OfficialDocSheet
          doc={doc}
          lines={lines}
          profileMap={profileMap}
          references={references}
        />
      </div>

      <DocAuxPanels
        resolvedAttachments={resolvedAttachments}
        lines={lines}
        logs={logs}
      />
    </div>
  );
}
