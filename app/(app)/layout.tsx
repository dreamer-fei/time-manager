import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/layout/bottom-nav";

// 该布局需要读取登录态（cookies），声明为动态路由
export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 未登录 → 跳转到登录页（登录拦截）
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-dvh">
      <main className="mx-auto w-full max-w-md px-4 pb-24">{children}</main>
      <BottomNav />
    </div>
  );
}
