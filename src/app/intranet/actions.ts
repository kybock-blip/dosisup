'use server';

import { requireStaff } from '@/lib/auth';
import { notifyApprovalEvent, type ApprovalNotifyEvent } from '@/lib/notify';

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
