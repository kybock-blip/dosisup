-- 1단계: 동적 게시판 추가 · 삭제 · 관리 스키마 (무손실 마이그레이션)
-- Supabase SQL Editor에 전체 붙여넣고 실행하세요.

-- 1. 게시판 메타 테이블
create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9_-]{0,47}$'),
  name text not null,
  description text not null default '',
  board_type text not null default 'list' check (board_type in ('list', 'gallery')),
  read_scope text not null default 'public' check (read_scope in ('public', 'member', 'staff')),
  write_scope text not null default 'admin' check (write_scope in ('admin', 'staff', 'member')),
  categories text[] not null default '{}'::text[],
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_boards_sort
  on public.boards (is_active, sort_order asc, created_at asc);

-- 2. 게시글 테이블
create table if not exists public.board_posts (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards(id) on delete cascade,
  category text not null default '',
  title text not null,
  content text not null,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null default '',
  is_pinned boolean not null default false,
  view_count int not null default 0,
  thumbnail_url text,
  attachments jsonb not null default '[]'::jsonb,
  external_links jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_board_posts_board_list
  on public.board_posts (board_id, is_pinned desc, created_at desc);

create index if not exists idx_board_posts_category
  on public.board_posts (board_id, category);

-- 3. 댓글 테이블
create table if not exists public.board_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.board_posts(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  author_name text not null default '',
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_board_comments_post
  on public.board_comments (post_id, created_at asc);

-- 4. 권한 헬퍼 및 조회수 증가 RPC
create or replace function public.is_staff()
returns boolean language sql security definer stable set search_path = public as $$
  -- 3단계(is_staff 컬럼 도입) 전까지는 profiles 등록 임직원을 staff로 간주
  select exists (select 1 from public.profiles where id = auth.uid());
$$;

create or replace function public.can_read_board(p_board_id uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1
    from public.boards b
    where b.id = p_board_id
      and (
        public.is_admin()
        or (
          b.is_active = true
          and (
            b.read_scope = 'public'
            or (b.read_scope = 'member' and auth.uid() is not null)
            or (b.read_scope = 'staff' and public.is_staff())
          )
        )
      )
  );
$$;

create or replace function public.can_write_board(p_board_id uuid)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (
    select 1
    from public.boards b
    where b.id = p_board_id
      and (
        public.is_admin()
        or (
          b.is_active = true
          and (
            (b.write_scope = 'admin' and public.is_admin())
            or (b.write_scope = 'staff' and public.is_staff())
            or (b.write_scope = 'member' and auth.uid() is not null)
          )
        )
      )
  );
$$;

create or replace function public.increment_post_view(p_post_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.board_posts p
  set view_count = p.view_count + 1
  where p.id = p_post_id
    and public.can_read_board(p.board_id);
end;
$$;

-- 5. RLS 활성화 및 정책
alter table public.boards enable row level security;
alter table public.board_posts enable row level security;
alter table public.board_comments enable row level security;

-- boards 정책
drop policy if exists "boards_read_policy" on public.boards;
create policy "boards_read_policy" on public.boards
  for select to anon, authenticated
  using (is_active = true or public.is_admin());

drop policy if exists "boards_admin_write" on public.boards;
create policy "boards_admin_write" on public.boards
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- board_posts 정책
drop policy if exists "board_posts_read" on public.board_posts;
create policy "board_posts_read" on public.board_posts
  for select to anon, authenticated
  using (public.can_read_board(board_id));

drop policy if exists "board_posts_insert" on public.board_posts;
create policy "board_posts_insert" on public.board_posts
  for insert to authenticated
  with check (author_id = auth.uid() and public.can_write_board(board_id));

drop policy if exists "board_posts_update" on public.board_posts;
create policy "board_posts_update" on public.board_posts
  for update to authenticated
  using (author_id = auth.uid() or public.is_admin())
  with check ((author_id = auth.uid() and public.can_write_board(board_id)) or public.is_admin());

drop policy if exists "board_posts_delete" on public.board_posts;
create policy "board_posts_delete" on public.board_posts
  for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- board_comments 정책
drop policy if exists "board_comments_read" on public.board_comments;
create policy "board_comments_read" on public.board_comments
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.board_posts p
      where p.id = post_id and public.can_read_board(p.board_id)
    )
  );

drop policy if exists "board_comments_insert" on public.board_comments;
create policy "board_comments_insert" on public.board_comments
  for insert to authenticated
  with check (
    author_id = auth.uid()
    and exists (
      select 1 from public.board_posts p
      where p.id = post_id and public.can_read_board(p.board_id)
    )
  );

drop policy if exists "board_comments_delete" on public.board_comments;
create policy "board_comments_delete" on public.board_comments
  for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

-- 6. Postgres 권한 부여
grant select on public.boards to anon, authenticated;
grant insert, update, delete on public.boards to authenticated;

grant select on public.board_posts to anon, authenticated;
grant insert, update, delete on public.board_posts to authenticated;

grant select on public.board_comments to anon, authenticated;
grant insert, delete on public.board_comments to authenticated;

grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.can_read_board(uuid) to anon, authenticated;
grant execute on function public.can_write_board(uuid) to anon, authenticated;
grant execute on function public.increment_post_view(uuid) to anon, authenticated;

-- 7. 게시판 첨부파일 공개 Storage 버킷
insert into storage.buckets (id, name, public)
values ('board-files', 'board-files', true)
on conflict (id) do update set public = true;

drop policy if exists "board_files_read_public" on storage.objects;
create policy "board_files_read_public" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'board-files');

drop policy if exists "board_files_insert_auth" on storage.objects;
create policy "board_files_insert_auth" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'board-files');

drop policy if exists "board_files_update_owner_or_admin" on storage.objects;
create policy "board_files_update_owner_or_admin" on storage.objects
  for update to authenticated
  using (bucket_id = 'board-files' and (owner = auth.uid() or public.is_admin()))
  with check (bucket_id = 'board-files' and (owner = auth.uid() or public.is_admin()));

drop policy if exists "board_files_delete_owner_or_admin" on storage.objects;
create policy "board_files_delete_owner_or_admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'board-files' and (owner = auth.uid() or public.is_admin()));

-- 8. 기본 게시판 4종 시드
insert into public.boards (slug, name, description, board_type, read_scope, write_scope, categories, sort_order, is_active)
values
  ('notice', '공지사항', '협회의 주요 안내, 행사 일정 및 공고 사항을 전합니다.', 'list', 'public', 'admin', ARRAY['공지', '행사', '채용'], 1, true),
  ('resources', '자료실', '정관·규정, 연구보고서, 각종 서식 자료를 내려받을 수 있습니다.', 'list', 'public', 'staff', ARRAY['정관·규정', '연구자료', '서식'], 2, true),
  ('gallery', '활동사진 갤러리', '도시숲 현장 활동, 포럼, 캠페인 기록 사진을 공유합니다.', 'gallery', 'public', 'staff', ARRAY['현장활동', '교육·포럼', '행사'], 3, true),
  ('divisions', '분과 소식', '5대 전문 분과별 연구·활동 소식과 의견을 나눕니다.', 'list', 'public', 'member', ARRAY['정책·제도', '조성·관리', '생태·환경', '교육·치유', '시민참여'], 4, true)
on conflict (slug) do nothing;

-- 9. 기존 public.notices 무손실 안전 이관 (중복 시 건너뜀)
insert into public.board_posts (
  id,
  board_id,
  category,
  title,
  content,
  author_id,
  author_name,
  is_pinned,
  created_at,
  updated_at
)
select
  n.id,
  b.id,
  '공지',
  n.title,
  n.content,
  n.author_id,
  coalesce(p.name, '관리자'),
  false,
  n.created_at,
  n.created_at
from public.notices n
join public.boards b on b.slug = 'notice'
left join public.profiles p on p.id = n.author_id
where n.is_public = true
on conflict (id) do nothing;
