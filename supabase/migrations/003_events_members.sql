-- 3단계: 교육·행사 온라인 접수 + 회원·분과 네트워크 스키마 (무손실 마이그레이션)
-- Supabase SQL Editor에 전체 붙여넣고 실행하세요.

-- 1. profiles 확장 (기존 임직원은 is_staff = true, regular 등급으로 안전 보정)
alter table public.profiles
  add column if not exists division text not null default '',
  add column if not exists specialty text not null default '',
  add column if not exists phone text not null default '',
  add column if not exists fee_status text not null default 'unpaid',
  add column if not exists approved_at timestamptz;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'is_staff'
  ) then
    -- 기존 등록 계정은 모두 임직원이므로 true로 추가한 뒤 기본값을 false로 전환
    alter table public.profiles add column is_staff boolean not null default true;
    alter table public.profiles alter column is_staff set default false;
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'profiles' and column_name = 'member_grade'
  ) then
    alter table public.profiles add column member_grade text not null default 'pending';
    update public.profiles
    set member_grade = 'regular',
        approved_at = coalesce(approved_at, created_at)
    where is_staff = true or role = 'admin';
  end if;
end $$;

update public.profiles
set is_staff = true,
    member_grade = case when member_grade = 'pending' then 'regular' else member_grade end,
    approved_at = coalesce(approved_at, created_at)
where role = 'admin';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_member_grade_check'
  ) then
    alter table public.profiles
      add constraint profiles_member_grade_check
      check (member_grade in ('pending', 'regular', 'associate', 'sponsor', 'honorary'));
  end if;

  if not exists (
    select 1 from pg_constraint where conname = 'profiles_fee_status_check'
  ) then
    alter table public.profiles
      add constraint profiles_fee_status_check
      check (fee_status in ('paid', 'unpaid', 'exempt'));
  end if;
end $$;

-- 일반 사용자가 본인 프로필 수정 시 권한/등급/회비 컬럼 변조 방지 트리거
create or replace function public.protect_profile_privileges()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.is_staff := old.is_staff;
    new.role := old.role;
    new.member_grade := old.member_grade;
    new.fee_status := old.fee_status;
    new.approved_at := old.approved_at;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_privileges on public.profiles;
create trigger trg_protect_profile_privileges
  before update on public.profiles
  for each row execute function public.protect_profile_privileges();

-- 신규 가입 트리거 보완 (일반회원 가입 vs 관리자 임직원 생성 구분)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_is_staff boolean;
  v_grade text;
begin
  v_is_staff := (coalesce(new.raw_user_meta_data->>'is_staff', 'false') = 'true');
  v_grade := case when v_is_staff then 'regular' else 'pending' end;

  insert into public.profiles (
    id,
    name,
    position,
    is_staff,
    member_grade,
    division,
    specialty,
    phone,
    approved_at
  )
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)),
    case when v_is_staff then coalesce(nullif(trim(new.raw_user_meta_data->>'position'), ''), '담당자') else '회원' end,
    v_is_staff,
    v_grade,
    coalesce(new.raw_user_meta_data->>'division', ''),
    coalesce(new.raw_user_meta_data->>'specialty', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    case when v_is_staff then now() else null end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- 2. is_staff() 교체 및 전자결재 RLS 접근 차단 강화 (일반회원 접근 원천 차단)
create or replace function public.is_staff()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and (is_staff = true or role = 'admin')
  );
$$;

drop policy if exists "profiles_read_auth" on public.profiles;
drop policy if exists "profiles_read_self_or_staff" on public.profiles;
create policy "profiles_read_self_or_staff" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_staff());

drop policy if exists "documents_read_auth" on public.documents;
drop policy if exists "documents_read_staff" on public.documents;
create policy "documents_read_staff" on public.documents
  for select to authenticated
  using (public.is_staff());

drop policy if exists "documents_insert_self" on public.documents;
drop policy if exists "documents_insert_staff" on public.documents;
create policy "documents_insert_staff" on public.documents
  for insert to authenticated
  with check (author_id = auth.uid() and public.is_staff());

drop policy if exists "documents_update_revision_author" on public.documents;
create policy "documents_update_revision_author" on public.documents
  for update to authenticated
  using ((author_id = auth.uid() and status = 'revision' and public.is_staff()) or public.is_admin())
  with check ((author_id = auth.uid() and public.is_staff()) or public.is_admin());

drop policy if exists "lines_read_auth" on public.approval_lines;
drop policy if exists "lines_read_staff" on public.approval_lines;
create policy "lines_read_staff" on public.approval_lines
  for select to authenticated
  using (public.is_staff());

drop policy if exists "lines_insert_author" on public.approval_lines;
drop policy if exists "lines_insert_staff_author" on public.approval_lines;
create policy "lines_insert_staff_author" on public.approval_lines
  for insert to authenticated
  with check (
    public.is_staff()
    and exists (select 1 from public.documents d where d.id = doc_id and d.author_id = auth.uid())
  );

drop policy if exists "approval_logs_read_auth" on public.approval_logs;
drop policy if exists "approval_logs_read_staff" on public.approval_logs;
create policy "approval_logs_read_staff" on public.approval_logs
  for select to authenticated
  using (public.is_staff());

drop policy if exists "approval_logs_insert_self" on public.approval_logs;
drop policy if exists "approval_logs_insert_staff" on public.approval_logs;
create policy "approval_logs_insert_staff" on public.approval_logs
  for insert to authenticated
  with check (actor_id = auth.uid() and public.is_staff());

drop policy if exists "attachments_auth_all" on storage.objects;
drop policy if exists "attachments_staff_all" on storage.objects;
create policy "attachments_staff_all" on storage.objects
  for all to authenticated
  using (bucket_id = 'attachments' and public.is_staff())
  with check (bucket_id = 'attachments' and public.is_staff());

-- process_approval 대결 분기에도 is_staff() 검사 추가
create or replace function public.process_approval(
  p_doc_id uuid,
  p_action text,
  p_comment text default ''
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_doc public.documents%rowtype;
  v_line public.approval_lines%rowtype;
  v_remaining int;
  v_clean_comment text;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요합니다.';
  end if;

  if not public.is_staff() then
    raise exception '임직원만 결재를 처리할 수 있습니다.';
  end if;

  if p_action not in ('approved', 'rejected', 'revision', 'hold', 'final_approved', 'delegated') then
    raise exception '지원하지 않는 결재 처리 유형입니다.';
  end if;

  select * into v_doc
  from public.documents
  where id = p_doc_id;

  if not found then
    raise exception '문서를 찾을 수 없습니다.';
  end if;

  if v_doc.status not in ('pending', 'hold') then
    raise exception '진행 중이거나 보류 중인 문서만 결재할 수 있습니다.';
  end if;

  select * into v_line
  from public.approval_lines
  where doc_id = p_doc_id and status in ('waiting', 'hold')
  order by step_order asc
  limit 1;

  if not found then
    raise exception '대기 중인 결재 단계가 없습니다.';
  end if;

  v_clean_comment := nullif(trim(p_comment), '');

  if p_action = 'delegated' then
    if v_doc.author_id = auth.uid() then
      raise exception '기안자 본인은 대결할 수 없습니다.';
    end if;
    if v_line.approver_id = auth.uid() then
      raise exception '본인 차례에는 일반 승인 또는 전결을 사용하세요.';
    end if;

    update public.approval_lines
    set status = 'delegated',
        acted_by = auth.uid(),
        comment = v_clean_comment,
        acted_at = now()
    where id = v_line.id;

    select count(*) into v_remaining
    from public.approval_lines
    where doc_id = p_doc_id and status in ('waiting', 'hold');

    update public.documents
    set status = case when v_remaining = 0 then 'approved' else 'pending' end,
        updated_at = now()
    where id = p_doc_id;

  else
    if v_line.approver_id <> auth.uid() then
      raise exception '현재 결재 차례가 아닙니다.';
    end if;

    if p_action = 'final_approved' and v_line.line_type <> 'approve' then
      raise exception '합의 단계에서는 전결 처리할 수 없습니다.';
    end if;

    update public.approval_lines
    set status = p_action,
        acted_by = auth.uid(),
        comment = v_clean_comment,
        acted_at = now()
    where id = v_line.id;

    if p_action = 'final_approved' then
      update public.documents
      set status = 'approved', updated_at = now()
      where id = p_doc_id;
    elsif p_action in ('rejected', 'revision', 'hold') then
      update public.documents
      set status = p_action, updated_at = now()
      where id = p_doc_id;
    else
      select count(*) into v_remaining
      from public.approval_lines
      where doc_id = p_doc_id and status in ('waiting', 'hold');

      update public.documents
      set status = case when v_remaining = 0 then 'approved' else 'pending' end,
          updated_at = now()
      where id = p_doc_id;
    end if;
  end if;

  insert into public.approval_logs (doc_id, actor_id, action, comment)
  values (p_doc_id, auth.uid(), p_action, v_clean_comment);
end;
$$;

-- 3. 교육·행사 공고 테이블
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '교육·세미나',
  summary text not null default '',
  content text not null default '',
  apply_start date not null,
  apply_end date not null,
  event_date text not null default '',
  location text not null default '',
  capacity int not null default 30 check (capacity >= 0),
  status_override text not null default 'auto' check (status_override in ('auto', 'open', 'closed_early', 'ended')),
  poster_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_events_created
  on public.events (created_at desc);

alter table public.events enable row level security;

drop policy if exists "events_read_all" on public.events;
create policy "events_read_all" on public.events
  for select to anon, authenticated
  using (true);

drop policy if exists "events_admin_write" on public.events;
create policy "events_admin_write" on public.events
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;

-- 4. 교육·행사 온라인 신청 내역 테이블
create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null,
  phone text not null,
  email text not null,
  specialty text not null default '',
  note text not null default '',
  status text not null default 'applied' check (status in ('applied', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists idx_event_reg_event
  on public.event_registrations (event_id, created_at desc);

create index if not exists idx_event_reg_user
  on public.event_registrations (user_id, created_at desc);

alter table public.event_registrations enable row level security;

drop policy if exists "event_reg_read" on public.event_registrations;
create policy "event_reg_read" on public.event_registrations
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "event_reg_insert" on public.event_registrations;
create policy "event_reg_insert" on public.event_registrations
  for insert to anon, authenticated
  with check (
    status = 'applied'
    and (user_id is null or user_id = auth.uid())
  );

drop policy if exists "event_reg_update" on public.event_registrations;
create policy "event_reg_update" on public.event_registrations
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (public.is_admin() or (user_id = auth.uid() and status = 'cancelled'));

drop policy if exists "event_reg_delete_admin" on public.event_registrations;
create policy "event_reg_delete_admin" on public.event_registrations
  for delete to authenticated
  using (public.is_admin());

grant insert on public.event_registrations to anon;
grant select, insert, update, delete on public.event_registrations to authenticated;

-- 5. 행사별 유효 신청 인원 집계 RPC (개인정보 노출 없이 숫자만 반환)
create or replace function public.get_event_counts()
returns table (event_id uuid, active_count bigint)
language sql security definer stable set search_path = public as $$
  select r.event_id, count(*)::bigint as active_count
  from public.event_registrations r
  where r.status in ('applied', 'confirmed')
  group by r.event_id;
$$;

grant execute on function public.get_event_counts() to anon, authenticated;
