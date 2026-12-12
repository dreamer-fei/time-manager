-- ============================================================
-- 任务自定义排序：新增 sort_order 列
-- 一次性粘贴到 Supabase 后台 → SQL Editor 里执行
-- 说明：sort_order 为空 = 未手动排序（沿用默认优先级排序）；
--       有值 = 用户拖动后的自定义顺序（数字越小越靠前）
-- ============================================================

alter table public.tasks add column if not exists sort_order integer;
