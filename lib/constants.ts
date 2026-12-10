/** 时间黑洞分类（数据库存英文代号，界面文案在 lib/i18n.ts） */
export const TIME_WASTE_CATEGORIES = [
  { value: "social", color: "#257de0" },
  { value: "browsing", color: "#f47230" },
  { value: "procrastination", color: "#00b894" },
  { value: "other", color: "#c2c2c2" },
] as const;

export function categoryColor(value: string): string {
  return TIME_WASTE_CATEGORIES.find((c) => c.value === value)?.color ?? "#c2c2c2";
}

/** 任务优先级（四象限法，界面文案在 lib/i18n.ts） */
export const TASK_PRIORITIES = [
  { value: "important-urgent" },
  { value: "important-not-urgent" },
  { value: "not-important-urgent" },
  { value: "not-important-not-urgent" },
] as const;

/** 任务状态（界面文案在 lib/i18n.ts） */
export const TASK_STATUSES = [
  { value: "pending" },
  { value: "completed" },
  { value: "missed" },
] as const;
