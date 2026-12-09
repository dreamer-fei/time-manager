import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-2xl font-semibold">DailyFlow</h1>
        <p className="text-sm text-muted-foreground">记录 · 反思 · 规划 · 成长</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>注册</CardTitle>
          <CardDescription>创建账号，开始记录你的成长</CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm />
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        已有账号？{" "}
        <Link href="/auth/login" className="text-primary hover:underline">
          去登录
        </Link>
      </p>
    </div>
  );
}
