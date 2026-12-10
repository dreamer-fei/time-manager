import { translate, type Language } from "@/lib/i18n";

/** 把分钟数格式化成「X小时Y分钟」或「X分钟」（按语言） */
export function formatDuration(minutes: number, lang: Language): string {
  if (minutes < 60) return translate(lang, "duration.minutes", { n: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (m === 0) return translate(lang, "duration.hours", { h });
  return translate(lang, "duration.hoursMinutes", { h, m });
}
