import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-dvh">
        <main className="mx-auto w-full max-w-md px-4 pb-24">{children}</main>
        <BottomNav />
      </div>
    </AuthGuard>
  );
}
