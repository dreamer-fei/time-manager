-- ============================================================
-- 任务优先级改为「四象限法」（重要 / 紧急）
-- 一次性粘贴到 Supabase 后台 → SQL Editor 里执行
-- ============================================================

-- 1) 迁移旧数据（如果有旧的高/中/低）
update public.tasks set priority = 'important-urgent' where priority = 'high';
update public.tasks set priority = 'important-not-urgent' where priority = 'medium';
update public.tasks set priority = 'not-important-not-urgent' where priority = 'low';

-- 2) 更新默认值
alter table public.tasks alter column priority set default 'important-not-urgent';

-- 3) 更新约束（允许新的四个值）
alter table public.tasks drop constraint if exists tasks_priority_check;
alter table public.tasks add constraint tasks_priority_check check (
  priority in ('important-urgent', 'important-not-urgent', 'not-important-urgent', 'not-important-not-urgent')
);
