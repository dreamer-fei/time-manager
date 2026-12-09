import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-2xl font-semibold">DailyFlow</h1>
        <p className="text-sm text-muted-foreground">记录 · 反思 · 规划 · 成长</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>登录</CardTitle>
          <CardDescription>欢迎回来，登录后继续你的每日复盘</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        还没有账号？{" "}
        <Link href="/auth/register" className="text-primary hover:underline">
          去注册
        </Link>
      </p>
    </div>
  );
}
