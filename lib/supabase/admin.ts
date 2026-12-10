import { createClient } from "@supabase/supabase-js";

/**
 * 服务端管理员客户端：使用 service_role 密钥，可绕过 RLS。
 * 只用于服务端敏感操作（如删除账号），绝不能暴露给浏览器。
 */
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    },
  );
}
