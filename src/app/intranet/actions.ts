'use server';

import { revalidatePath } from 'next/cache';
import { requireStaff } from '@/lib/auth';
import { notifyApprovalEvent, type ApprovalNotifyEvent } from '@/lib/notify';
import { sanitizeDocAttachments } from '@/lib/types';

export async function recordSubmittedLogAction(docId: string, title: string, docNo?: string) {
  try {
    const staff = await requireStaff();
    if (!staff) return;

    await staff.supabase
      .from('approval_logs')
      .insert({ doc_id: docId, actor_id: staff.userId, action: 'submitted', comment: null });

    await notifyApprovalEvent({
      docId,
      docNo,
      title,
      action: 'submitted',
      actorName: `${staff.name} (${staff.position})`,
    });
  } catch (err) {
    console.error('[intranet/actions] recordSubmittedLogAction 실패:', err);
  }
}

export async function notifyApprovalAction(
  docId: string,
  action: ApprovalNotifyEvent['action'],
  comment?: string
) {
  try {
    const staff = await requireStaff();
    if (!staff) return;

    const { data: doc } = await staff.supabase
      .from('documents')
      .select('doc_no, title')
      .eq('id', docId)
      .maybeSingle();

    if (!doc) return;

    await notifyApprovalEvent({
      docId,
      docNo: doc.doc_no,
      title: doc.title,
      action,
      actorName: `${staff.name} (${staff.position})`,
      comment: comment?.trim() || undefined,
    });
  } catch (err) {
    console.error('[intranet/actions] notifyApprovalAction 실패:', err);
  }
}

export async function deleteDocumentAction(
  docId: string
): Promise<{ ok: boolean; message?: string }> {
  const staff = await requireStaff();
  if (!staff) return { ok: false, message: '로그인이 필요합니다.' };

  const { data: doc, error: fetchErr } = await staff.supabase
    .from('documents')
    .select('id, doc_no, title, author_id, status, attachment_path, attachments, approval_lines(status)')
    .eq('id', docId)
    .maybeSingle();

  if (fetchErr || !doc) {
    return { ok: false, message: '문서를 찾을 수 없습니다.' };
  }

  const isAdmin = staff.role === 'admin';
  const lines = (doc.approval_lines ?? []) as { status: string }[];
  const isUnactedAuthor =
    doc.author_id === staff.userId &&
    doc.status === 'pending' &&
    lines.every((l) => l.status === 'waiting');

  if (!isAdmin && !isUnactedAuthor) {
    return { ok: false, message: '관리자이거나 결재 진행 전인 기안자 본인만 삭제할 수 있습니다.' };
  }

  const storagePaths = Array.from(
    new Set(
      [
        ...sanitizeDocAttachments(doc.attachments).map((att) => att.path),
        doc.attachment_path,
      ].filter((p): p is string => Boolean(p && p.trim().length > 0))
    )
  );

  const { data: deleted, error } = await staff.supabase
    .from('documents')
    .delete()
    .eq('id', docId)
    .select('id');

  if (error || !deleted || deleted.length === 0) {
    return { ok: false, message: error?.message ?? '문서 삭제 권한이 없거나 이미 삭제되었습니다.' };
  }

  if (storagePaths.length > 0) {
    try {
      await staff.supabase.storage.from('attachments').remove(storagePaths);
    } catch {
      // 첨부파일 정리 실패는 문서 삭제 성공을 막지 않음
    }
  }

  revalidatePath('/intranet');
  revalidatePath('/intranet/admin/accounting');
  return { ok: true };
}
