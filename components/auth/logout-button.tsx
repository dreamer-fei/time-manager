"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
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
      {loading ? "退出中…" : "退出登录"}
    </Button>
  );
}
