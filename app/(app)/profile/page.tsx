"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoutButton } from "@/components/auth/logout-button";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { deleteAccount } from "@/lib/actions";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProfilePage() {
  const { lang, setLang, t } = useI18n();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [editing, setEditing] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();
      if (sessionError || !session) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      const user = session.user;
      setUserId(user.id);
      setEmail(user.email ?? "");

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("nickname, created_at")
        .eq("id", user.id)
        .maybeSingle();
      if (profileError) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      setNickname(profile?.nickname ?? "");
      setCreatedAt(profile?.created_at ?? "");
      setLoading(false);
    })();
  }, [reloadKey]);

  function startEdit() {
    setNicknameInput(nickname);
    setEditing(true);
  }

  async function saveNickname() {
    const supabase = createClient();
    const trimmed = nicknameInput.trim();
    const { error } = await supabase
      .from("profiles")
      .upsert({ id: userId, nickname: trimmed }, { onConflict: "id" });
    if (error) {
      window.alert(t("common.saveFailed"));
      return;
    }
    setNickname(trimmed);
    setEditing(false);
  }

  const createdAtLabel = createdAt
    ? new Date(createdAt).toLocaleDateString(lang === "zh" ? "zh-CN" : "en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  async function handleDeleteAccount() {
    if (!window.confirm(t("profile.deleteConfirm"))) {
      return;
    }

    setDeleting(true);
    const result = await deleteAccount();
    if (!result.ok) {
      setDeleting(false);
      window.alert(t("common.saveFailed"));
      return;
    }
    window.location.href = "/auth/login";
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-5 pt-4">
        <Skeleton className="h-7 w-24" />
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-44 w-full rounded-lg" />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">{t("profile.title")}</h1>
        <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      </div>
    );
  }

  const avatarChar = (nickname || email || "?").charAt(0).toUpperCase();

  return (
    <div className="flex flex-col gap-5 pt-4">
      <h1 className="text-xl font-semibold">{t("profile.title")}</h1>

      <div className="flex flex-col items-center gap-2 rounded-lg border p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
          {avatarChar}
        </div>
        <div className="text-lg font-semibold">{nickname || t("profile.noNickname")}</div>
        <div className="text-sm text-muted-foreground">{email}</div>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">语言 / Language</span>
          <div className="flex rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setLang("zh")}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                lang === "zh" ? "bg-background shadow-sm" : "text-muted-foreground"
              }`}
            >
              中文
            </button>
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
                lang === "en" ? "bg-background shadow-sm" : "text-muted-foreground"
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label>{t("profile.nickname")}</Label>
          {editing ? (
            <div className="flex gap-2">
              <Input
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder={t("profile.nicknamePlaceholder")}
              />
              <Button size="sm" onClick={saveNickname}>
                {t("common.save")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                {t("common.cancel")}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-sm">{nickname || t("profile.unset")}</span>
              <Button size="sm" variant="outline" onClick={startEdit}>
                {t("profile.edit")}
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">{t("profile.email")}</span>
          <span className="text-sm">{email}</span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">{t("profile.createdAt")}</span>
          <span className="text-sm">{createdAtLabel || "—"}</span>
        </div>

        <div className="flex flex-col gap-2">
          <Label>{t("profile.changePassword")}</Label>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">••••••••</span>
            <Button size="sm" variant="outline" onClick={() => setPwDialogOpen(true)}>
              {t("profile.edit")}
            </Button>
          </div>
        </div>
      </div>

      <LogoutButton />

      <Dialog open={pwDialogOpen} onOpenChange={setPwDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("profile.changePassword")}</DialogTitle>
          </DialogHeader>
          <ChangePasswordForm
            onSuccess={() => {
              setPwDialogOpen(false);
              window.alert(t("auth.passwordChanged"));
            }}
          />
        </DialogContent>
      </Dialog>

      <Button
        variant="destructive"
        onClick={handleDeleteAccount}
        disabled={deleting}
        className="w-full"
      >
        {deleting ? t("profile.deleting") : t("profile.deleteAccount")}
      </Button>
    </div>
  );
}
