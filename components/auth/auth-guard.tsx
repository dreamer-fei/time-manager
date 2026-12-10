"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * 客户端登录守卫：在浏览器本地快速判断是否已登录，
 * 未登录则跳转到登录页。真正的数据安全由数据库层 RLS 保证。
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (cancelled) return;
      if (!session) {
        router.replace("/auth/login");
      } else {
        setAuthed(true);
        // 预热四个页面路由，让底部导航切换更快（静态页面，预取开销很小）
        router.prefetch("/review");
        router.prefetch("/plan");
        router.prefetch("/stats");
        router.prefetch("/profile");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!authed) {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pt-4">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
