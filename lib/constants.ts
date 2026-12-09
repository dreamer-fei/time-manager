/** 时间黑洞分类（数据库存英文代号，界面显示中文） */
export const TIME_WASTE_CATEGORIES = [
  { value: "social", label: "社交娱乐" },
  { value: "browsing", label: "网络浏览" },
  { value: "procrastination", label: "拖延" },
  { value: "other", label: "其他" },
] as const;

export function categoryLabel(value: string): string {
  return TIME_WASTE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

/** 任务优先级 */
export const TASK_PRIORITIES = [
  { value: "high", label: "高" },
  { value: "medium", label: "中" },
  { value: "low", label: "低" },
] as const;

/** 任务状态 */
export const TASK_STATUSES = [
  { value: "pending", label: "待完成" },
  { value: "completed", label: "已完成" },
  { value: "missed", label: "未完成" },
] as const;

export function taskStatusLabel(value: string): string {
  return TASK_STATUSES.find((s) => s.value === value)?.label ?? value;
}
