export type DocType = 'expense' | 'proposal' | 'internal' | 'trip' | 'official' | 'leave_trip';
export type DocStatus = 'pending' | 'approved' | 'rejected' | 'revision' | 'hold';
export type LineType = 'approve' | 'agree';
export type StepStatus =
  | 'waiting'
  | 'approved'
  | 'rejected'
  | 'revision'
  | 'hold'
  | 'delegated'
  | 'final_approved';

export const DOC_TYPE_LABEL: Record<DocType, string> = {
  expense: '지출결의서',
  proposal: '품의서',
  internal: '내부결재',
  trip: '출장보고서',
  official: '기안서·공문',
  leave_trip: '출장·휴가 신청서',
};

export const LINE_TYPE_LABEL: Record<LineType, string> = {
  approve: '결재',
  agree: '합의',
};

export const STATUS_LABEL: Record<DocStatus | StepStatus, string> = {
  pending: '진행중',
  waiting: '대기',
  approved: '승인',
  rejected: '반려',
  revision: '검토(재상신)',
  hold: '보류',
  delegated: '대결',
  final_approved: '전결',
};

export const STATUS_BADGE: Record<DocStatus | StepStatus, string> = {
  pending: 'border border-sol-amber/30 bg-sol-sun-soft text-sol-amber',
  waiting: 'border border-sol-border bg-sol-recess text-sol-muted',
  approved: 'border border-sol-forest/30 bg-sol-mint/35 text-sol-deep',
  rejected: 'border border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson',
  revision: 'border border-sol-amber/50 bg-sol-sun-soft text-sol-amber',
  hold: 'border border-sol-border bg-sol-recess text-sol-deep',
  delegated: 'border border-sol-forest/40 bg-sol-mint/45 text-sol-deep',
  final_approved: 'border border-sol-forest bg-sol-forest/15 text-sol-deep',
};

export const LOG_ACTION_LABEL: Record<string, string> = {
  submitted: '기안 상신',
  resubmitted: '수정 재상신',
  approved: '승인',
  final_approved: '전결 승인',
  delegated: '대결 승인',
  revision: '검토(재상신 요청)',
  hold: '보류',
  rejected: '반려',
};

export const BUDGET_CATEGORIES = [
  '1. 도시숲 조사·연구 및 정책개발',
  '2. 도시숲 조성·관리 및 기술지원',
  '3. 학교숲·생활권 도시숲 체험·교육',
  '4. 탄소중립·생태환경 보전 캠페인',
  '5. 전문인력 양성 및 포럼·학술행사',
  '6. 민·관·학 협력 네트워크 사업',
  '일반운영비',
  '예비비·기타',
] as const;

export interface Profile {
  id: string;
  name: string;
  position: string;
  role: 'member' | 'admin';
}

export interface ExpenseItem {
  item: string;
  amount: number;
  note: string;
}

export interface DocAttachment {
  name: string;
  path?: string;
  url?: string;
  size?: number;
}

export interface ApprovalLine {
  id: string;
  doc_id: string;
  step_order: number;
  approver_id: string;
  line_type?: LineType;
  status: StepStatus;
  comment: string | null;
  acted_at: string | null;
  acted_by?: string | null;
  approver?: { name: string; position: string } | null;
  acted_by_profile?: { name: string; position: string } | null;
}

export interface ApprovalLog {
  id: string;
  doc_id: string;
  actor_id: string | null;
  action: string;
  comment: string | null;
  created_at: string;
  actor?: { name: string; position: string } | null;
}

export interface DocumentRow {
  id: string;
  doc_no: string;
  type: DocType;
  title: string;
  author_id: string;
  status: DocStatus;
  budget_category?: string | null;
  payload: Record<string, unknown>;
  attachment_path: string | null;
  attachment_name: string | null;
  attachments?: DocAttachment[];
  reference_ids?: string[];
  created_at: string;
  updated_at?: string;
  author?: { name: string; position: string } | null;
  approval_lines?: ApprovalLine[];
}

export const formatKRW = (n: number) => `${Number(n || 0).toLocaleString('ko-KR')}원`;
export const formatDate = (iso: string) => iso.slice(0, 10);

export function sanitizeDocAttachments(input: unknown): DocAttachment[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((x): x is Record<string, unknown> => Boolean(x) && typeof x === 'object')
    .map((x) => ({
      name: String(x.name ?? '').trim(),
      path: x.path ? String(x.path).trim() : undefined,
      url: x.url ? String(x.url).trim() : undefined,
      size: typeof x.size === 'number' ? x.size : undefined,
    }))
    .filter((x) => x.name && (x.path || x.url));
}
