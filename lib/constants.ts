/** 时间黑洞分类（数据库存英文代号，界面显示中文；color 为图表配色） */
export const TIME_WASTE_CATEGORIES = [
  { value: "social", label: "社交娱乐", color: "#257de0" },
  { value: "browsing", label: "网络浏览", color: "#f47230" },
  { value: "procrastination", label: "拖延", color: "#00b894" },
  { value: "other", label: "其他", color: "#c2c2c2" },
] as const;

export function categoryLabel(value: string): string {
  return TIME_WASTE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export function categoryColor(value: string): string {
  return TIME_WASTE_CATEGORIES.find((c) => c.value === value)?.color ?? "#c2c2c2";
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

export function taskPriorityLabel(value: string): string {
  return TASK_PRIORITIES.find((p) => p.value === value)?.label ?? value;
}
