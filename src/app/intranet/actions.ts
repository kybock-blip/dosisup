'use server';

import { createClient } from '@/lib/supabase-server';
import { notifyApprovalEvent, type ApprovalNotifyEvent } from '@/lib/notify';

export async function recordSubmittedLogAction(docId: string, title: string, docNo?: string) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: me } = await supabase
      .from('profiles')
      .select('name, position')
      .eq('id', user.id)
      .maybeSingle();

    await supabase
      .from('approval_logs')
      .insert({ doc_id: docId, actor_id: user.id, action: 'submitted', comment: null });

    await notifyApprovalEvent({
      docId,
      docNo,
      title,
      action: 'submitted',
      actorName: me ? `${me.name} (${me.position})` : user.email ?? '기안자',
    });
  } catch {
    // 마이그레이션 전이거나 알림 실패 시 기안 흐름에 영향 없음
  }
}

export async function notifyApprovalAction(
  docId: string,
  action: ApprovalNotifyEvent['action'],
  comment?: string
) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [{ data: me }, { data: doc }] = await Promise.all([
      supabase.from('profiles').select('name, position').eq('id', user.id).maybeSingle(),
      supabase.from('documents').select('doc_no, title').eq('id', docId).maybeSingle(),
    ]);

    if (!doc) return;

    await notifyApprovalEvent({
      docId,
      docNo: doc.doc_no,
      title: doc.title,
      action,
      actorName: me ? `${me.name} (${me.position})` : user.email ?? '결재자',
      comment: comment?.trim() || undefined,
    });
  } catch {
    // 알림 실패 시 결재 흐름에 영향 없음
  }
}
