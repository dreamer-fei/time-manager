import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BottomNav } from "@/components/layout/bottom-nav";

// 该布局需要读取登录态（cookies），声明为动态渲染
export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const supabase = await createClient();
  // 用 getSession 从本地 Cookie 读登录态（不发起网络请求），避免每次切换页面都卡顿。
  // 真正的数据安全由数据库层 RLS 保证，这里只做「有无登录态」的跳转判断。
  const {
    data: { session },
  } = await supabase.auth.getSession();

  // 未登录 → 跳转到登录页（登录拦截）
  if (!session) {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-dvh">
      <main className="mx-auto w-full max-w-md px-4 pb-24">{children}</main>
      <BottomNav />
    </div>
  );
}
