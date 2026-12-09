/**
 * 把 Supabase 返回的英文错误信息翻译成通俗中文。
 */
export function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "邮箱或密码不正确";
  if (m.includes("email not confirmed")) return "邮箱尚未验证，请先查收验证邮件";
  if (m.includes("already registered")) return "该邮箱已注册，请直接登录";
  if (m.includes("at least 6")) return "密码至少需要 6 位";
  if (m.includes("invalid format") || m.includes("validate email"))
    return "邮箱格式不正确";
  if (m.includes("rate limit") || m.includes("too many"))
    return "操作过于频繁，请稍后再试";
  return "操作失败，请重试";
}
