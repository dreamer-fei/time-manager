import { translate, type Language } from "@/lib/i18n";

/** 把 Supabase 返回的英文错误信息翻译成对应语言 */
export function translateAuthError(message: string, lang: Language): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return translate(lang, "err.invalidLogin");
  if (m.includes("email not confirmed")) return translate(lang, "err.emailNotConfirmed");
  if (m.includes("already registered")) return translate(lang, "err.alreadyRegistered");
  if (m.includes("at least 6")) return translate(lang, "err.passwordShort");
  if (m.includes("invalid format") || m.includes("validate email"))
    return translate(lang, "err.invalidEmail");
  if (m.includes("rate limit") || m.includes("too many"))
    return translate(lang, "err.rateLimit");
  return translate(lang, "err.generic");
}
