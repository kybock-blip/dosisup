export type DocType = 'expense' | 'proposal' | 'internal' | 'trip';
export type DocStatus = 'pending' | 'approved' | 'rejected';
export type StepStatus = 'waiting' | 'approved' | 'rejected';

export const DOC_TYPE_LABEL: Record<DocType, string> = {
  expense: '지출결의서',
  proposal: '품의서',
  internal: '내부결재',
  trip: '출장보고서',
};

export const STATUS_LABEL: Record<DocStatus | StepStatus, string> = {
  pending: '진행중',
  waiting: '대기',
  approved: '승인',
  rejected: '반려',
};

export const STATUS_BADGE: Record<DocStatus | StepStatus, string> = {
  pending: 'border border-earth/30 bg-earth-soft text-earth',
  waiting: 'border border-rule bg-recess text-muted',
  approved: 'border border-forest/30 bg-forest-soft text-forest',
  rejected: 'border border-crimson/30 bg-crimson-soft text-crimson',
};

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

export interface ApprovalLine {
  id: string;
  doc_id: string;
  step_order: number;
  approver_id: string;
  status: StepStatus;
  comment: string | null;
  acted_at: string | null;
  approver?: { name: string; position: string } | null;
}

export interface DocumentRow {
  id: string;
  doc_no: string;
  type: DocType;
  title: string;
  author_id: string;
  status: DocStatus;
  payload: Record<string, unknown>;
  attachment_path: string | null;
  attachment_name: string | null;
  created_at: string;
  author?: { name: string; position: string } | null;
  approval_lines?: ApprovalLine[];
}

export const formatKRW = (n: number) => `${Number(n || 0).toLocaleString('ko-KR')}원`;
export const formatDate = (iso: string) => iso.slice(0, 10);
