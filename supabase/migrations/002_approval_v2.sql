-- 2단계: 전자결재 시스템 고도화 스키마 (무손실 마이그레이션)
-- Supabase SQL Editor에 전체 붙여넣고 실행하세요.

-- 1. documents 테이블 확장
alter table public.documents
  add column if not exists budget_category text,
  add column if not exists attachments jsonb not null default '[]'::jsonb,
  add column if not exists reference_ids uuid[] not null default '{}'::uuid[];

-- 기존 type / status 체크 제약조건 안전 교체
do $$
declare
  r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'documents'
      and c.contype = 'c'
      and (
        pg_get_constraintdef(c.oid) ilike '%type%'
        or pg_get_constraintdef(c.oid) ilike '%status%'
      )
  loop
    execute format('alter table public.documents drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table public.documents
  add constraint documents_type_check
    check (type in ('expense', 'proposal', 'internal', 'trip', 'official', 'leave_trip')),
  add constraint documents_status_check
    check (status in ('pending', 'approved', 'rejected', 'revision', 'hold'));

-- 문서번호 자동 부여 함수 업데이트 (official, leave_trip 추가)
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
      when 'official' then '공문'
      when 'leave_trip' then '근태'
      else '문서'
    end;
    new.doc_no := to_char(now(), 'YYYY') || '-' || prefix || '-' || lpad(nextval('public.doc_no_seq')::text, 4, '0');
  end if;
  return new;
end;
$$;

drop policy if exists "documents_update_revision_author" on public.documents;
create policy "documents_update_revision_author" on public.documents
  for update to authenticated
  using ((author_id = auth.uid() and status = 'revision') or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());

-- 2. approval_lines 테이블 확장
alter table public.approval_lines
  add column if not exists line_type text not null default 'approve',
  add column if not exists acted_by uuid references public.profiles(id) on delete set null;

do $$
declare
  r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'approval_lines'
      and c.contype = 'c'
      and (
        pg_get_constraintdef(c.oid) ilike '%status%'
        or pg_get_constraintdef(c.oid) ilike '%line_type%'
      )
  loop
    execute format('alter table public.approval_lines drop constraint if exists %I', r.conname);
  end loop;
end $$;

alter table public.approval_lines
  add constraint approval_lines_line_type_check
    check (line_type in ('approve', 'agree')),
  add constraint approval_lines_status_check
    check (status in ('waiting', 'approved', 'rejected', 'revision', 'hold', 'delegated', 'final_approved'));

-- 3. 결재 감사 로그 테이블
create table if not exists public.approval_logs (
  id uuid primary key default gen_random_uuid(),
  doc_id uuid not null references public.documents(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  comment text,
  created_at timestamptz not null default now()
);

create index if not exists idx_approval_logs_doc
  on public.approval_logs (doc_id, created_at asc);

alter table public.approval_logs enable row level security;

drop policy if exists "approval_logs_read_auth" on public.approval_logs;
create policy "approval_logs_read_auth" on public.approval_logs
  for select to authenticated using (true);

drop policy if exists "approval_logs_insert_self" on public.approval_logs;
create policy "approval_logs_insert_self" on public.approval_logs
  for insert to authenticated with check (actor_id = auth.uid());

grant select, insert on public.approval_logs to authenticated;

-- 4. 순차 결재 처리 RPC 고도화 (승인·반려·검토/재상신·보류·전결·대결)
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
    if not exists (select 1 from public.profiles where id = auth.uid()) then
      raise exception '등록된 임직원만 대결 처리할 수 있습니다.';
    end if;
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
      -- approved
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

-- 5. 검토(재상신) 문서 수정 후 재상신 RPC
create or replace function public.resubmit_document(
  p_doc_id uuid,
  p_title text,
  p_payload jsonb,
  p_budget_category text default null,
  p_attachments jsonb default '[]'::jsonb,
  p_reference_ids uuid[] default '{}'::uuid[],
  p_lines jsonb default '[]'::jsonb,
  p_comment text default ''
)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_doc public.documents%rowtype;
  v_first_att jsonb;
  v_item jsonb;
  v_idx int := 0;
begin
  if auth.uid() is null then
    raise exception '로그인이 필요합니다.';
  end if;

  select * into v_doc
  from public.documents
  where id = p_doc_id;

  if not found then
    raise exception '문서를 찾을 수 없습니다.';
  end if;

  if v_doc.author_id <> auth.uid() then
    raise exception '기안자 본인만 재상신할 수 있습니다.';
  end if;

  if v_doc.status <> 'revision' then
    raise exception '검토(재상신) 상태의 문서만 수정 후 재상신할 수 있습니다.';
  end if;

  if coalesce(trim(p_title), '') = '' then
    raise exception '제목을 입력해주세요.';
  end if;

  if jsonb_typeof(coalesce(p_attachments, '[]'::jsonb)) = 'array'
     and jsonb_array_length(coalesce(p_attachments, '[]'::jsonb)) > 0 then
    v_first_att := coalesce(p_attachments, '[]'::jsonb)->0;
  end if;

  update public.documents
  set title = trim(p_title),
      payload = coalesce(p_payload, '{}'::jsonb),
      budget_category = nullif(trim(coalesce(p_budget_category, '')), ''),
      attachments = coalesce(p_attachments, '[]'::jsonb),
      attachment_path = case when v_first_att is not null then nullif(v_first_att->>'path', '') else null end,
      attachment_name = case when v_first_att is not null then nullif(v_first_att->>'name', '') else null end,
      reference_ids = coalesce(p_reference_ids, '{}'::uuid[]),
      status = 'pending',
      updated_at = now()
  where id = p_doc_id;

  if jsonb_typeof(coalesce(p_lines, '[]'::jsonb)) = 'array'
     and jsonb_array_length(coalesce(p_lines, '[]'::jsonb)) > 0 then
    delete from public.approval_lines where doc_id = p_doc_id;
    for v_item in select * from jsonb_array_elements(p_lines)
    loop
      v_idx := v_idx + 1;
      insert into public.approval_lines (doc_id, step_order, approver_id, line_type, status)
      values (
        p_doc_id,
        v_idx,
        (v_item->>'approver_id')::uuid,
        case when (v_item->>'line_type') = 'agree' then 'agree' else 'approve' end,
        'waiting'
      );
    end loop;
  else
    update public.approval_lines
    set status = 'waiting',
        comment = null,
        acted_at = null,
        acted_by = null
    where doc_id = p_doc_id;
  end if;

  insert into public.approval_logs (doc_id, actor_id, action, comment)
  values (p_doc_id, auth.uid(), 'resubmitted', nullif(trim(p_comment), ''));
end;
$$;

grant execute on function public.process_approval(uuid, text, text) to authenticated;
grant execute on function public.resubmit_document(uuid, text, jsonb, text, jsonb, uuid[], jsonb, text) to authenticated;
