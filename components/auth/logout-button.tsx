"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function LogoutButton() {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    // 整页跳转，确保登录态和组件状态都被彻底重置
    window.location.href = "/auth/login";
  }

  return (
    <Button
      variant="outline"
      onClick={handleLogout}
      disabled={loading}
      className="w-full"
    >
      {loading ? t("auth.loggingOut") : t("auth.logout")}
    </Button>
  );
}
