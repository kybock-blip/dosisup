-- 4단계: 법인 회계 · 사업비 집행 요약 스키마 (무손실 마이그레이션)
-- Supabase SQL Editor에 전체 붙여넣고 실행하세요.

-- 1. 회계연도 × 사업 카테고리 예산 테이블
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  fiscal_year int not null check (fiscal_year between 2020 and 2100),
  category text not null,
  budget_amount bigint not null default 0 check (budget_amount >= 0),
  note text not null default '',
  sort_order int not null default 0,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null,
  unique (fiscal_year, category)
);

create index if not exists idx_budgets_year_sort
  on public.budgets (fiscal_year, sort_order asc, category asc);

alter table public.budgets enable row level security;

drop policy if exists "budgets_read_staff" on public.budgets;
create policy "budgets_read_staff" on public.budgets
  for select to authenticated
  using (public.is_staff());

drop policy if exists "budgets_write_admin" on public.budgets;
create policy "budgets_write_admin" on public.budgets
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select, insert, update, delete on public.budgets to authenticated;

-- 2. 기본 사업 카테고리 시드 (2026·2027 회계연도)
insert into public.budgets (fiscal_year, category, budget_amount, sort_order)
select y.fiscal_year, c.category, 0, c.sort_order
from (values (2026), (2027)) as y(fiscal_year)
cross join (
  values
    ('1. 도시숲 조사·연구 및 정책개발', 1),
    ('2. 도시숲 조성·관리 및 기술지원', 2),
    ('3. 학교숲·생활권 도시숲 체험·교육', 3),
    ('4. 탄소중립·생태환경 보전 캠페인', 4),
    ('5. 전문인력 양성 및 포럼·학술행사', 5),
    ('6. 민·관·학 협력 네트워크 사업', 6),
    ('일반운영비', 7),
    ('예비비·기타', 8)
) as c(category, sort_order)
on conflict (fiscal_year, category) do nothing;
