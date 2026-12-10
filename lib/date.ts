import { translate, type Language } from "@/lib/i18n";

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

/** 星期几（周一、周二…） */
export function weekdayLabel(dateStr: string, lang: Language): string {
  return translate(lang, `weekday.${parseDateStr(dateStr).getDay()}`);
}

/** 用于界面显示的友好文案：今天 / 昨天 / 明天 / 12月10日 周三 */
export function formatDisplayDate(dateStr: string, lang: Language): string {
  const today = todayStr();
  if (dateStr === today) return translate(lang, "date.today");
  if (dateStr === addDays(today, -1)) return translate(lang, "date.yesterday");
  if (dateStr === addDays(today, 1)) return translate(lang, "date.tomorrow");
  const d = parseDateStr(dateStr);
  return translate(lang, "date.monthDayWeekday", {
    month: d.getMonth() + 1,
    day: d.getDate(),
    weekday: weekdayLabel(dateStr, lang),
  });
}

/** 该日期所在周的周一 */
export function startOfWeek(dateStr: string): string {
  const d = parseDateStr(dateStr);
  const diff = d.getDay() === 0 ? 6 : d.getDay() - 1;
  d.setDate(d.getDate() - diff);
  return toDateStr(d);
}

/** 该日期所在月的第一天 */
export function startOfMonth(dateStr: string): string {
  return `${dateStr.slice(0, 7)}-01`;
}

/** 该日期所在月的最后一天 */
export function endOfMonth(dateStr: string): string {
  const [y, m] = dateStr.split("-").map(Number);
  return `${dateStr.slice(0, 7)}-${String(new Date(y, m, 0).getDate()).padStart(2, "0")}`;
}
