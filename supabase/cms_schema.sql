-- 홈페이지 콘텐츠·이미지 CMS 스키마 (기존 프로젝트 추가 실행용)
-- Supabase SQL Editor에 붙여넣고 실행하세요.

-- 1. 홈페이지 섹션별 콘텐츠 테이블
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

-- 2. 홈페이지 공개 이미지 Storage 버킷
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
