export interface ApprovalNotifyEvent {
  docId: string;
  docNo?: string;
  title: string;
  action:
    | 'submitted'
    | 'resubmitted'
    | 'approved'
    | 'rejected'
    | 'revision'
    | 'hold'
    | 'final_approved'
    | 'delegated';
  actorName: string;
  comment?: string;
}

export interface MemberNotifyEvent {
  action: 'signup_pending' | 'approved';
  name: string;
  email?: string;
  division?: string;
  specialty?: string;
  gradeLabel?: string;
  actorName?: string;
}

export interface EventRegNotifyEvent {
  action: 'registered' | 'cancelled' | 'confirmed';
  eventTitle: string;
  applicantName: string;
  phone?: string;
  email?: string;
  actorName?: string;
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

const MEMBER_ACTION_TEXT: Record<MemberNotifyEvent['action'], string> = {
  signup_pending: '신규 회원가입 승인 대기',
  approved: '회원가입 승인 완료',
};

const EVENT_ACTION_TEXT: Record<EventRegNotifyEvent['action'], string> = {
  registered: '교육·행사 신청 접수',
  confirmed: '교육·행사 참가 확정',
  cancelled: '교육·행사 신청 취소',
};

async function postJsonSafe(channel: string, url: string, body: Record<string, unknown>) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.error(`[notify:${channel}] HTTP ${res.status} ${res.statusText}`);
    }
  } catch (err) {
    console.error(`[notify:${channel}] 전송 실패:`, err instanceof Error ? err.message : err);
  }
}

async function dispatchNotification(
  category: 'approval' | 'member' | 'event',
  summary: string,
  payload: Record<string, unknown>,
): Promise<void> {
  const webhookUrl = process.env.NOTIFY_WEBHOOK_URL || process.env.APPROVAL_WEBHOOK_URL;
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!webhookUrl && !(botToken && chatId)) return;

  const tasks: Promise<void>[] = [];
  if (webhookUrl) {
    tasks.push(postJsonSafe(`${category}:webhook`, webhookUrl, { category, ...payload, summary }));
  }
  if (botToken && chatId) {
    tasks.push(
      postJsonSafe(
        `${category}:telegram`,
        `https://api.telegram.org/bot${botToken}/sendMessage`,
        { chat_id: chatId, text: summary },
      ),
    );
  }

  await Promise.allSettled(tasks);
}

/**
 * 전자결재 알림 훅 (NOTIFY_WEBHOOK_URL / APPROVAL_WEBHOOK_URL 또는 TELEGRAM_BOT_TOKEN+TELEGRAM_CHAT_ID).
 * 미설정 시 조용히 종료되고, 실패해도 본 처리를 차단하지 않습니다.
 */
export async function notifyApprovalEvent(event: ApprovalNotifyEvent): Promise<void> {
  const summary = `[전자결재 · ${ACTION_TEXT[event.action]}] ${
    event.docNo ? `(${event.docNo}) ` : ''
  }${event.title} - ${event.actorName}${event.comment ? ` / 의견: ${event.comment}` : ''}`;
  await dispatchNotification('approval', summary, { ...event });
}

/**
 * 회원가입 승인 대기 / 승인 완료 알림 훅.
 */
export async function notifyMemberEvent(event: MemberNotifyEvent): Promise<void> {
  const details = [
    event.gradeLabel,
    event.division,
    event.specialty,
    event.email,
    event.actorName ? `처리: ${event.actorName}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const summary = `[회원 · ${MEMBER_ACTION_TEXT[event.action]}] ${event.name}${
    details ? ` (${details})` : ''
  }`;
  await dispatchNotification('member', summary, { ...event });
}

/**
 * 교육·행사 신청 / 확정 / 취소 알림 훅.
 */
export async function notifyEventRegistration(event: EventRegNotifyEvent): Promise<void> {
  const details = [
    event.phone,
    event.email,
    event.actorName ? `처리: ${event.actorName}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const summary = `[교육·행사 · ${EVENT_ACTION_TEXT[event.action]}] ${event.eventTitle} - ${
    event.applicantName
  }${details ? ` (${details})` : ''}`;
  await dispatchNotification('event', summary, { ...event });
}
