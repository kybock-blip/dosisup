-- 6단계: 비영리민간단체 등록 대비 하이브리드 ERP 통합 스키마 (무손실 마이그레이션 초안)
-- 실행 전 사용자 검토 후 Supabase SQL Editor에 붙여넣거나 마이그레이션으로 적용하세요.
-- 기존 테이블(profiles, documents, approval_lines, events, budgets, site_contents 등)은 변경·삭제하지 않습니다.

-- 1. 통합 회원명부 (온라인 profiles + 오프라인 수기 가입자 통합, 100인+ 공식 명부 집계용)
create table if not exists public.member_registry (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  name text not null,
  member_grade text not null default 'regular'
    check (member_grade in ('regular', 'associate', 'sponsor', 'honorary')),
  division text not null default '',
  specialty text not null default '',
  phone text not null default '',
  email text not null default '',
  region text not null default '',
  joined_at date not null default current_date,
  left_at date,
  status text not null default 'active'
    check (status in ('active', 'withdrawn')),
  fee_status text not null default 'unpaid'
    check (fee_status in ('paid', 'unpaid', 'exempt')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_member_registry_status_grade
  on public.member_registry (status, member_grade, joined_at desc);

alter table public.member_registry enable row level security;

drop policy if exists "member_registry_read_staff" on public.member_registry;
create policy "member_registry_read_staff" on public.member_registry
  for select to authenticated
  using (public.is_staff());

drop policy if exists "member_registry_write_admin" on public.member_registry;
create policy "member_registry_write_admin" on public.member_registry
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.member_registry to authenticated;
grant all on public.member_registry to service_role;

-- 2. 임원 임기·선임 대장
create table if not exists public.org_officers (
  id uuid primary key default gen_random_uuid(),
  role_title text not null,
  name text not null,
  phone text not null default '',
  email text not null default '',
  term_start date,
  term_end date,
  appointed_meeting text not null default '',
  status text not null default 'active'
    check (status in ('active', 'retired')),
  drive_url text not null default '',
  note text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_org_officers_status_sort
  on public.org_officers (status, sort_order asc, term_end asc nulls last);

alter table public.org_officers enable row level security;

drop policy if exists "org_officers_read_staff" on public.org_officers;
create policy "org_officers_read_staff" on public.org_officers
  for select to authenticated
  using (public.is_staff());

drop policy if exists "org_officers_write_admin" on public.org_officers;
create policy "org_officers_write_admin" on public.org_officers
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.org_officers to authenticated;
grant all on public.org_officers to service_role;

-- 3. 총회·이사회·위원회 회의록 대장
create table if not exists public.meeting_minutes (
  id uuid primary key default gen_random_uuid(),
  meeting_type text not null
    check (meeting_type in ('general_assembly', 'board', 'committee')),
  session_no text not null default '',
  title text not null,
  meeting_date date not null,
  location text not null default '',
  total_members int not null default 0 check (total_members >= 0),
  attended_members int not null default 0 check (attended_members >= 0),
  summary text not null default '',
  resolutions text not null default '',
  drive_url text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_meeting_minutes_date
  on public.meeting_minutes (meeting_date desc, meeting_type);

alter table public.meeting_minutes enable row level security;

drop policy if exists "meeting_minutes_read_staff" on public.meeting_minutes;
create policy "meeting_minutes_read_staff" on public.meeting_minutes
  for select to authenticated
  using (public.is_staff());

drop policy if exists "meeting_minutes_write_admin" on public.meeting_minutes;
create policy "meeting_minutes_write_admin" on public.meeting_minutes
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.meeting_minutes to authenticated;
grant all on public.meeting_minutes to service_role;

-- 4. 정관·규정 제·개정 이력 대장
create table if not exists public.org_bylaws (
  id uuid primary key default gen_random_uuid(),
  doc_type text not null
    check (doc_type in ('articles', 'regulation')),
  title text not null,
  version_label text not null default '',
  enacted_date date not null,
  approved_by_authority_date date,
  summary text not null default '',
  is_current boolean not null default true,
  drive_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_org_bylaws_type_date
  on public.org_bylaws (doc_type, is_current desc, enacted_date desc);

alter table public.org_bylaws enable row level security;

drop policy if exists "org_bylaws_read_staff" on public.org_bylaws;
create policy "org_bylaws_read_staff" on public.org_bylaws
  for select to authenticated
  using (public.is_staff());

drop policy if exists "org_bylaws_write_admin" on public.org_bylaws;
create policy "org_bylaws_write_admin" on public.org_bylaws
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.org_bylaws to authenticated;
grant all on public.org_bylaws to service_role;

-- 5. 비영리 단식부기 수입·지출 출납장부 (회비·후원금·보조금·사업수입 + 결재 지출결의서 연동)
create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  fiscal_year int not null check (fiscal_year between 2020 and 2100),
  tx_date date not null,
  tx_type text not null check (tx_type in ('income', 'expense')),
  fund_source text not null
    check (fund_source in ('dues', 'donation_general', 'donation_designated', 'subsidy', 'business', 'other')),
  budget_category text not null default '',
  counterparty text not null default '',
  description text not null default '',
  amount bigint not null check (amount > 0),
  doc_id uuid references public.documents(id) on delete set null,
  member_registry_id uuid references public.member_registry(id) on delete set null,
  drive_url text not null default '',
  note text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 승인 완료 지출결의서 중복 이관 방지
create unique index if not exists idx_finance_tx_doc_unique
  on public.finance_transactions (doc_id)
  where doc_id is not null;

create index if not exists idx_finance_tx_year_date
  on public.finance_transactions (fiscal_year, tx_date desc, tx_type);

create index if not exists idx_finance_tx_fund_category
  on public.finance_transactions (fiscal_year, fund_source, budget_category);

alter table public.finance_transactions enable row level security;

drop policy if exists "finance_tx_read_staff" on public.finance_transactions;
create policy "finance_tx_read_staff" on public.finance_transactions
  for select to authenticated
  using (public.is_staff());

drop policy if exists "finance_tx_write_admin" on public.finance_transactions;
create policy "finance_tx_write_admin" on public.finance_transactions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.finance_transactions to authenticated;
grant all on public.finance_transactions to service_role;

-- 6. 공익활동 실적 대장 (최근 1년 이상 실적서 및 증빙 아카이브 연계)
create table if not exists public.public_activities (
  id uuid primary key default gen_random_uuid(),
  activity_type text not null
    check (activity_type in ('education', 'campaign', 'research', 'volunteer', 'cooperation')),
  title text not null,
  start_date date not null,
  end_date date not null,
  location text not null default '',
  target_group text not null default '',
  is_public_benefit boolean not null default true,
  participant_count int not null default 0 check (participant_count >= 0),
  summary text not null default '',
  outcomes text not null default '',
  event_id uuid references public.events(id) on delete set null,
  doc_id uuid references public.documents(id) on delete set null,
  photo_urls jsonb not null default '[]'::jsonb,
  drive_url text not null default '',
  press_url text not null default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_public_activities_date_type
  on public.public_activities (start_date desc, activity_type);

alter table public.public_activities enable row level security;

drop policy if exists "public_activities_read_staff" on public.public_activities;
create policy "public_activities_read_staff" on public.public_activities
  for select to authenticated
  using (public.is_staff());

drop policy if exists "public_activities_write_admin" on public.public_activities;
create policy "public_activities_write_admin" on public.public_activities
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.public_activities to authenticated;
grant all on public.public_activities to service_role;
