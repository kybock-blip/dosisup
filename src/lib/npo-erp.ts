import { buildUtf8BomCsv, type FeeStatus, type MemberGrade } from './events-members';

export type RegistryGrade = Exclude<MemberGrade, 'pending'>;
export type RegistryStatus = 'active' | 'withdrawn';
export type OfficerStatus = 'active' | 'retired';
export type MeetingType = 'general_assembly' | 'board' | 'committee';
export type BylawType = 'articles' | 'regulation';
export type FinanceTxType = 'income' | 'expense';
export type FundSource =
  | 'dues'
  | 'donation_general'
  | 'donation_designated'
  | 'subsidy'
  | 'business'
  | 'other';
export type ActivityType =
  | 'education'
  | 'campaign'
  | 'research'
  | 'volunteer'
  | 'cooperation';

export interface MemberRegistryRow {
  id: string;
  profile_id: string | null;
  name: string;
  member_grade: RegistryGrade;
  division: string;
  specialty: string;
  phone: string;
  email: string;
  region: string;
  joined_at: string;
  left_at: string | null;
  status: RegistryStatus;
  fee_status: FeeStatus;
  note: string;
  created_at: string;
  updated_at: string;
}

export interface OrgOfficerRow {
  id: string;
  role_title: string;
  name: string;
  phone: string;
  email: string;
  term_start: string | null;
  term_end: string | null;
  appointed_meeting: string;
  status: OfficerStatus;
  drive_url: string;
  note: string;
  sort_order: number;
  created_at: string;
}

export interface MeetingMinuteRow {
  id: string;
  meeting_type: MeetingType;
  session_no: string;
  title: string;
  meeting_date: string;
  location: string;
  total_members: number;
  attended_members: number;
  summary: string;
  resolutions: string;
  drive_url: string;
  created_by: string | null;
  created_at: string;
}

export interface OrgBylawRow {
  id: string;
  doc_type: BylawType;
  title: string;
  version_label: string;
  enacted_date: string;
  approved_by_authority_date: string | null;
  summary: string;
  is_current: boolean;
  drive_url: string;
  created_at: string;
}

export interface FinanceTransactionRow {
  id: string;
  fiscal_year: number;
  tx_date: string;
  tx_type: FinanceTxType;
  fund_source: FundSource;
  budget_category: string;
  counterparty: string;
  description: string;
  amount: number;
  doc_id: string | null;
  member_registry_id: string | null;
  drive_url: string;
  note: string;
  created_by: string | null;
  created_at: string;
}

export interface PublicActivityRow {
  id: string;
  activity_type: ActivityType;
  title: string;
  start_date: string;
  end_date: string;
  location: string;
  target_group: string;
  is_public_benefit: boolean;
  participant_count: number;
  summary: string;
  outcomes: string;
  event_id: string | null;
  doc_id: string | null;
  photo_urls: string[];
  drive_url: string;
  press_url: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export const REGISTRY_GRADE_OPTIONS: RegistryGrade[] = [
  'regular',
  'associate',
  'sponsor',
  'honorary',
];

export const MEETING_TYPE_LABEL: Record<MeetingType, string> = {
  general_assembly: '총회',
  board: '이사회',
  committee: '위원회',
};

export const BYLAW_TYPE_LABEL: Record<BylawType, string> = {
  articles: '정관',
  regulation: '내부 규정',
};

export const FUND_SOURCE_LABEL: Record<FundSource, string> = {
  dues: '회비',
  donation_general: '일반후원금',
  donation_designated: '지정후원금',
  subsidy: '보조금',
  business: '사업수입',
  other: '기타',
};

export const ACTIVITY_TYPE_LABEL: Record<ActivityType, string> = {
  education: '교육·세미나',
  campaign: '캠페인·홍보',
  research: '조사·연구',
  volunteer: '봉사활동',
  cooperation: '민·관·학 협력',
};

export const DRIVE_ARCHIVE_LINKS = {
  root: 'https://drive.google.com/drive/folders/1Wd2d6IqEEFpqEqlrzlWBpiia9VnP-y4-',
  governance: 'https://drive.google.com/drive/folders/1An_as-99zlQbAMIY7iboNvLSugWXDi6R',
  accounting: 'https://drive.google.com/drive/folders/1DTlAuqKM0LJv2vOaI-j5StOIY-LJ2Lol',
  activities: 'https://drive.google.com/drive/folders/1Ix4Uh41YHTT_YlNvIe8QPxpcm96XQ_GI',
  submission: 'https://drive.google.com/drive/folders/1dt-SEtY8qT_UGLJHRrnHbrx0jhCZmHX-',
} as const;

export function downloadUtf8Csv(
  filename: string,
  headers: string[],
  rows: (string | number | null | undefined)[][]
) {
  const csv = buildUtf8BomCsv(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
