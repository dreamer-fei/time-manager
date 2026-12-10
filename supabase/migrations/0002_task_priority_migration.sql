-- ============================================================
-- 任务优先级改为「四象限法」（重要 / 紧急）
-- 一次性粘贴到 Supabase 后台 → SQL Editor 里执行
-- 注意：必须先删旧约束，再更新数据，最后加新约束
-- ============================================================

-- 1) 删除 tasks.priority 上旧的 CHECK 约束（自动找到实际名称）
do $$
declare
  cname text;
begin
  select conname into cname
  from pg_constraint
  where conrelid = 'public.tasks'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) like '%priority%';
  if cname is not null then
    execute format('alter table public.tasks drop constraint %I', cname);
  end if;
end $$;

-- 2) 迁移旧数据（此时旧约束已删除，可安全更新）
update public.tasks set priority = 'important-urgent' where priority = 'high';
update public.tasks set priority = 'important-not-urgent' where priority = 'medium';
update public.tasks set priority = 'not-important-not-urgent' where priority = 'low';

-- 3) 更新默认值
alter table public.tasks alter column priority set default 'important-not-urgent';

-- 4) 添加新约束
alter table public.tasks add constraint tasks_priority_check check (
  priority in ('important-urgent', 'important-not-urgent', 'not-important-urgent', 'not-important-not-urgent')
);
