-- 한국도시숲진흥협회 (KUFPA) 홈페이지 + 전자결재 최소 스키마
-- Supabase SQL Editor에 전체 붙여넣고 실행하세요.

-- 1. 임직원 프로필
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  position text not null default '담당자', -- 예: 담당자, 국장, 이사장
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now()
);

-- 신규 가입/초대 시 자동으로 profiles 생성
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, position)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'position', '담당자')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 트리거 생성 이전에 이미 만들어진 계정도 profiles에 자동 동기화
insert into public.profiles (id, name, position)
select
  u.id,
  coalesce(u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)),
  coalesce(u.raw_user_meta_data->>'position', '담당자')
from auth.users u
on conflict (id) do nothing;

-- 2. 홈페이지 공지사항
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  author_id uuid references public.profiles(id) on delete set null,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. 전자결재 문서 (4종 양식 공통)
create sequence if not exists public.doc_no_seq start 1;

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  doc_no text not null unique,
  type text not null check (type in ('expense', 'proposal', 'internal', 'trip')),
  title text not null,
  author_id uuid not null references public.profiles(id),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  payload jsonb not null default '{}'::jsonb,
  attachment_path text,
  attachment_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.assign_doc_no()
returns trigger language plpgsql as $$
declare
  prefix text;
begin
  if new.doc_no is null or new.doc_no = '' then
    prefix := case new.type
      when 'expense' then '지출'
      when 'proposal' then '품의'
      when 'internal' then '내부'
      when 'trip' then '출장'
    end;
    new.doc_no := to_char(now(), 'YYYY') || '-' || prefix || '-' || lpad(nextval('public.doc_no_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_assign_doc_no on public.documents;
create trigger trg_assign_doc_no
  before insert on public.documents
  for each row execute function public.assign_doc_no();

-- 4. 결재선
create table if not exists public.approval_lines (
  id uuid primary key default gen_random_uuid(),
  doc_id uuid not null references public.documents(id) on delete cascade,
  step_order int not null,
  approver_id uuid not null references public.profiles(id),
  status text not null default 'waiting' check (status in ('waiting', 'approved', 'rejected')),
  comment text,
  acted_at timestamptz,
  unique (doc_id, step_order)
);

-- 5. 순차 결재 처리 RPC (DB 레벨에서 본인 차례 검증)
create or replace function public.process_approval(
  p_doc_id uuid,
  p_action text,
  p_comment text default ''
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_line public.approval_lines%rowtype;
  v_remaining int;
begin
  if p_action not in ('approved', 'rejected') then
    raise exception 'Invalid action';
  end if;

  -- 현재 대기 중인 가장 빠른 결재 단계 조회
  select * into v_line
  from public.approval_lines
  where doc_id = p_doc_id and status = 'waiting'
  order by step_order asc
  limit 1;

  if not found then
    raise exception '대기 중인 결재 단계가 없습니다.';
  end if;

  if v_line.approver_id <> auth.uid() then
    raise exception '현재 결재 차례가 아닙니다.';
  end if;

  update public.approval_lines
  set status = p_action, comment = nullif(trim(p_comment), ''), acted_at = now()
  where id = v_line.id;

  if p_action = 'rejected' then
    update public.documents set status = 'rejected', updated_at = now() where id = p_doc_id;
  else
    select count(*) into v_remaining
    from public.approval_lines
    where doc_id = p_doc_id and status = 'waiting';

    if v_remaining = 0 then
      update public.documents set status = 'approved', updated_at = now() where id = p_doc_id;
    else
      update public.documents set updated_at = now() where id = p_doc_id;
    end if;
  end if;
end;
$$;

-- 6. RLS (행 수준 보안)
alter table public.profiles enable row level security;
alter table public.notices enable row level security;
alter table public.documents enable row level security;
alter table public.approval_lines enable row level security;

create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- profiles
create policy "profiles_read_auth" on public.profiles
  for select to authenticated using (true);
create policy "profiles_update_self_or_admin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin());

-- notices
create policy "notices_read_public" on public.notices
  for select to anon, authenticated using (is_public = true or auth.role() = 'authenticated');
create policy "notices_write_admin" on public.notices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- documents (로그인한 임직원만 열람/기안 가능)
create policy "documents_read_auth" on public.documents
  for select to authenticated using (true);
create policy "documents_insert_self" on public.documents
  for insert to authenticated with check (author_id = auth.uid());

-- approval_lines
create policy "lines_read_auth" on public.approval_lines
  for select to authenticated using (true);
create policy "lines_insert_author" on public.approval_lines
  for insert to authenticated
  with check (exists (select 1 from public.documents d where d.id = doc_id and d.author_id = auth.uid()));

-- 7. 테이블·시퀀스·RPC 권한 부여 (RLS와 별개로 Postgres 기본 권한 필요)
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.notices to anon, authenticated;
grant insert, update, delete on public.notices to authenticated;
grant select, insert, update on public.documents to authenticated;
grant select, insert, update on public.approval_lines to authenticated;
grant usage, select on sequence public.doc_no_seq to authenticated;
grant execute on function public.process_approval(uuid, text, text) to authenticated;

-- 8. 첨부파일 Storage 버킷 (비공개, 로그인 임직원 전용)
insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

create policy "attachments_auth_all" on storage.objects
  for all to authenticated
  using (bucket_id = 'attachments')
  with check (bucket_id = 'attachments');

-- 9. 홈페이지 콘텐츠·이미지 CMS
create table if not exists public.site_contents (
  section text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);

alter table public.site_contents enable row level security;

drop policy if exists "site_contents_read_all" on public.site_contents;
create policy "site_contents_read_all" on public.site_contents
  for select to anon, authenticated using (true);

drop policy if exists "site_contents_write_admin" on public.site_contents;
create policy "site_contents_write_admin" on public.site_contents
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

grant select on public.site_contents to anon, authenticated;
grant insert, update, delete on public.site_contents to authenticated;

insert into storage.buckets (id, name, public)
values ('site-assets', 'site-assets', true)
on conflict (id) do update set public = true;

drop policy if exists "site_assets_read_public" on storage.objects;
create policy "site_assets_read_public" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'site-assets');

drop policy if exists "site_assets_write_admin" on storage.objects;
create policy "site_assets_write_admin" on storage.objects
  for all to authenticated
  using (bucket_id = 'site-assets' and public.is_admin())
  with check (bucket_id = 'site-assets' and public.is_admin());
