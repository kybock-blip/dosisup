export interface ApprovalNotifyEvent {
  docId: string;
  docNo?: string;
  title: string;
  action: 'submitted' | 'resubmitted' | 'approved' | 'rejected' | 'revision' | 'hold' | 'final_approved' | 'delegated';
  actorName: string;
  comment?: string;
}

const ACTION_TEXT: Record<ApprovalNotifyEvent['action'], string> = {
  submitted: '신규 기안 상신',
  resubmitted: '수정 재상신',
  approved: '결재 승인',
  final_approved: '전결 승인',
  delegated: '대결 승인',
  revision: '검토(재상신 요청)',
  hold: '결재 보류',
  rejected: '결재 반려',
};

/**
 * 결재 알림 확장 훅.
 * APPROVAL_WEBHOOK_URL 또는 TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID 설정 시 외부 알림을 발송하며,
 * 미설정 시 조용히 종료되고 오류가 발생해도 결재 처리 흐름을 차단하지 않습니다.
 */
export async function notifyApprovalEvent(event: ApprovalNotifyEvent): Promise<void> {
  const webhookUrl = process.env.APPROVAL_WEBHOOK_URL;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!webhookUrl && !(botToken && chatId)) return;

  const summary = `[전자결재 · ${ACTION_TEXT[event.action]}] ${event.docNo ? `(${event.docNo}) ` : ''}${event.title} - ${event.actorName}${event.comment ? ` / 의견: ${event.comment}` : ''}`;

  const tasks: Promise<unknown>[] = [];

  if (webhookUrl) {
    tasks.push(
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...event, summary }),
      })
    );
  }

  if (botToken && chatId) {
    tasks.push(
      fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: summary }),
      })
    );
  }

  await Promise.allSettled(tasks);
}
