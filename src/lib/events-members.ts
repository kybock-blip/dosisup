export type MemberGrade = 'pending' | 'regular' | 'associate' | 'sponsor' | 'honorary';
export type FeeStatus = 'paid' | 'unpaid' | 'exempt';
export type EventStatusOverride = 'auto' | 'open' | 'closed_early' | 'ended';
export type RegistrationStatus = 'applied' | 'confirmed' | 'cancelled';

export const MEMBER_DIVISIONS = [
  '나무의사 분과',
  '수목치료기술자 분과',
  '숲해설가 분과',
  '산림치유지도사 분과',
  '유아숲지도사 분과',
] as const;

export const SPECIALTY_OPTIONS = [
  '나무의사',
  '수목치료기술자',
  '숲해설가',
  '산림치유지도사',
  '유아숲지도사',
  '일반·기타',
] as const;

export const EVENT_CATEGORIES = [
  '역량강화 교육',
  '세미나·포럼',
  '현장 워크숍',
  '시민 산림교육',
  '정기총회·행사',
] as const;

export const MEMBER_GRADE_LABEL: Record<MemberGrade, string> = {
  pending: '승인대기',
  regular: '정회원',
  associate: '준회원',
  sponsor: '후원회원',
  honorary: '명예회원',
};

export const MEMBER_GRADE_BADGE: Record<MemberGrade, string> = {
  pending: 'border border-sol-amber/40 bg-sol-sun-soft text-sol-amber',
  regular: 'border border-sol-forest/35 bg-sol-mint/40 text-sol-deep',
  associate: 'border border-sol-border bg-sol-recess text-sol-deep',
  sponsor: 'border border-sol-forest/30 bg-sol-sun-soft/80 text-sol-forest',
  honorary: 'border border-sol-deep/30 bg-sol-recess text-sol-forest',
};

export const FEE_STATUS_LABEL: Record<FeeStatus, string> = {
  paid: '납부완료',
  unpaid: '미납·확인전',
  exempt: '면제',
};

export const FEE_STATUS_BADGE: Record<FeeStatus, string> = {
  paid: 'border border-sol-forest/30 bg-sol-mint/35 text-sol-deep',
  unpaid: 'border border-sol-amber/30 bg-sol-sun-soft text-sol-amber',
  exempt: 'border border-sol-border bg-sol-recess text-sol-muted',
};

export const EVENT_STATUS_OVERRIDE_LABEL: Record<EventStatusOverride, string> = {
  auto: '자동 (기간·정원 기준)',
  open: '접수중 (수동 고정)',
  closed_early: '조기마감',
  ended: '종료',
};

export const REG_STATUS_LABEL: Record<RegistrationStatus, string> = {
  applied: '접수',
  confirmed: '확정',
  cancelled: '취소',
};

export const REG_STATUS_BADGE: Record<RegistrationStatus, string> = {
  applied: 'border border-sol-amber/30 bg-sol-sun-soft text-sol-amber',
  confirmed: 'border border-sol-forest/35 bg-sol-mint/40 text-sol-deep',
  cancelled: 'border border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson',
};

export interface EventRow {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  apply_start: string;
  apply_end: string;
  event_date: string;
  location: string;
  capacity: number;
  status_override: EventStatusOverride;
  poster_url: string | null;
  created_at: string;
}

export interface EventRegistrationRow {
  id: string;
  event_id: string;
  user_id: string | null;
  name: string;
  phone: string;
  email: string;
  specialty: string;
  note: string;
  status: RegistrationStatus;
  created_at: string;
  event?: {
    id: string;
    title: string;
    category: string;
    event_date: string;
    location: string;
  } | null;
}

export interface FullProfile {
  id: string;
  name: string;
  position: string;
  role: 'member' | 'admin';
  is_staff: boolean;
  member_grade: MemberGrade;
  division: string;
  specialty: string;
  phone: string;
  fee_status: FeeStatus;
  approved_at: string | null;
  created_at: string;
}

export type ComputedEventState = 'upcoming' | 'open' | 'closed_early' | 'ended';

export function computeEventStatus(
  ev: Pick<EventRow, 'apply_start' | 'apply_end' | 'capacity' | 'status_override'>,
  activeCount: number,
  todayIso = new Date().toISOString().slice(0, 10)
): {
  state: ComputedEventState;
  label: string;
  badge: string;
  canApply: boolean;
} {
  if (ev.status_override === 'ended') {
    return {
      state: 'ended',
      label: '종료',
      badge: 'border border-sol-border bg-sol-recess text-sol-muted',
      canApply: false,
    };
  }
  if (ev.status_override === 'closed_early') {
    return {
      state: 'closed_early',
      label: '조기마감',
      badge: 'border border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson',
      canApply: false,
    };
  }
  if (ev.status_override === 'open') {
    if (ev.capacity > 0 && activeCount >= ev.capacity) {
      return {
        state: 'closed_early',
        label: '정원마감',
        badge: 'border border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson',
        canApply: false,
      };
    }
    return {
      state: 'open',
      label: '접수중',
      badge: 'border border-sol-forest/35 bg-sol-mint/45 text-sol-deep',
      canApply: true,
    };
  }

  // auto
  if (todayIso < ev.apply_start) {
    return {
      state: 'upcoming',
      label: '접수예정',
      badge: 'border border-sol-amber/30 bg-sol-sun-soft text-sol-amber',
      canApply: false,
    };
  }
  if (todayIso > ev.apply_end) {
    return {
      state: 'ended',
      label: '종료',
      badge: 'border border-sol-border bg-sol-recess text-sol-muted',
      canApply: false,
    };
  }
  if (ev.capacity > 0 && activeCount >= ev.capacity) {
    return {
      state: 'closed_early',
      label: '조기마감',
      badge: 'border border-sol-crimson/30 bg-sol-crimson-soft text-sol-crimson',
      canApply: false,
    };
  }
  return {
    state: 'open',
    label: '접수중',
    badge: 'border border-sol-forest/35 bg-sol-mint/45 text-sol-deep',
    canApply: true,
  };
}

function escapeCsvCell(val: string | number | null | undefined): string {
  const s = String(val ?? '');
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildUtf8BomCsv(
  headers: string[],
  rows: (string | number | null | undefined)[][]
): string {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}
