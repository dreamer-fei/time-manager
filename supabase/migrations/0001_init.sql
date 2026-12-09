-- ============================================================
-- DailyFlow 初始数据库结构
-- 一次性粘贴到 Supabase 后台 → SQL Editor（SQL 编辑器）里执行
-- ============================================================

-- 1) profiles —— 用户资料（email 存在登录系统里，不重复存）
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text,
  created_at timestamptz not null default now()
);

-- 2) daily_reviews —— 每日复盘（同一用户 + 同一天 只有一条）
create table if not exists public.daily_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  review_date date not null,
  good_things text,
  improvements text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, review_date)
);

-- 3) time_waste_records —— 时间黑洞
create table if not exists public.time_waste_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  record_date date not null,
  activity_name text not null,
  category text not null check (category in ('social', 'browsing', 'procrastination', 'other')),
  duration_minutes integer not null check (duration_minutes >= 0),
  start_time time,
  end_time time,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4) tasks —— 任务 / 待办（也驱动时间轴）
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_date date not null,
  title text not null,
  description text,
  priority text not null default 'medium' check (priority in ('high', 'medium', 'low')),
  estimated_duration integer,
  status text not null default 'pending' check (status in ('pending', 'completed', 'missed')),
  start_time time,
  end_time time,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 索引：加速「按用户 + 日期」的查询
create index if not exists daily_reviews_user_date_idx on public.daily_reviews (user_id, review_date);
create index if not exists time_waste_user_date_idx on public.time_waste_records (user_id, record_date);
create index if not exists tasks_user_date_idx on public.tasks (user_id, task_date);

-- ============================================================
-- RLS：开启「行级安全」，这是数据隔离的核心
-- ============================================================
alter table public.profiles enable row level security;
alter table public.daily_reviews enable row level security;
alter table public.time_waste_records enable row level security;
alter table public.tasks enable row level security;

-- profiles：只能看/改/建自己的资料
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- 复盘 / 时间黑洞 / 任务：只能访问自己的数据
create policy "daily_reviews_all_own" on public.daily_reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "time_waste_all_own" on public.time_waste_records
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "tasks_all_own" on public.tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- 触发器：新用户注册时，自动创建一条 profiles 记录
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nickname)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'nickname', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- 权限授予：允许登录用户（authenticated）和匿名用户（anon）访问这些表
-- （真正的数据隔离由上面的 RLS 策略保证）
-- ============================================================
grant usage on schema public to anon, authenticated;
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;
