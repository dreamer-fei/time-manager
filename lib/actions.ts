"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/**
 * 删除当前登录用户的账号。
 * 业务数据（复盘/时间黑洞/任务/资料）由数据库的 on delete cascade 自动清理。
 */
export async function deleteAccount(): Promise<{ ok: boolean }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return { ok: false };

  return { ok: true };
}
