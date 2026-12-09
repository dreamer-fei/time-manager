/**
 * 日期工具：所有「业务日期」都用本地时区的 YYYY-MM-DD 字符串表示，
 * 避免数据库 UTC 时间与本地时区差 8 小时导致的日期错乱。
 */

export function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayStr(): string {
  return toDateStr(new Date());
}

/** 把 YYYY-MM-DD 解析为本地时区的 Date（当天 0 点） */
export function parseDateStr(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dateStr: string, n: number): string {
  const d = parseDateStr(dateStr);
  d.setDate(d.getDate() + n);
  return toDateStr(d);
}

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

/** 用于界面显示的友好文案：今天 / 昨天 / 明天 / 12月10日 周三 */
export function formatDisplayDate(dateStr: string): string {
  const today = todayStr();
  if (dateStr === today) return "今天";
  if (dateStr === addDays(today, -1)) return "昨天";
  if (dateStr === addDays(today, 1)) return "明天";
  const d = parseDateStr(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]}`;
}
