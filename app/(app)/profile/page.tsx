import { LogoutButton } from "@/components/auth/logout-button";

export default function ProfilePage() {
  return (
    <div className="flex flex-col gap-3 pt-6">
      <h1 className="text-xl font-semibold">个人中心</h1>
      <p className="text-sm text-muted-foreground">完整功能后续任务实现</p>
      <LogoutButton />
    </div>
  );
}
