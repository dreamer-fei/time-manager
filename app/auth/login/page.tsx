"use client";

import { useState } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/auth/login-form";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

export default function LoginPage() {
  const { t } = useI18n();
  const [forgotOpen, setForgotOpen] = useState(false);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 px-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-2xl font-semibold">DailyFlow</h1>
        <p className="text-sm text-muted-foreground">{t("auth.tagline")}</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{t("auth.login")}</CardTitle>
          <CardDescription>{t("auth.loginDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm />
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="mt-3 text-sm text-muted-foreground hover:text-foreground"
          >
            {t("auth.forgotPassword")}
          </button>
        </CardContent>
      </Card>
      <p className="text-center text-sm text-muted-foreground">
        {t("auth.noAccount")}{" "}
        <Link href="/auth/register" className="text-primary hover:underline">
          {t("auth.goRegister")}
        </Link>
      </p>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("auth.forgotPassword")}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{t("auth.resetPasswordDesc")}</p>
          <ForgotPasswordForm
            onSent={() => {
              setForgotOpen(false);
              window.alert(t("auth.resetEmailSent"));
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
