"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoutButton } from "@/components/auth/logout-button";
import { deleteAccount } from "@/lib/actions";

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [editing, setEditing] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);
      setEmail(user.email ?? "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("nickname, created_at")
        .eq("id", user.id)
        .maybeSingle();
      setNickname(profile?.nickname ?? "");
      setCreatedAt(profile?.created_at ?? "");
      setLoading(false);
    })();
  }, []);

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
      window.alert("保存失败，请重试");
      return;
    }
    setNickname(trimmed);
    setEditing(false);
  }

  const createdAtLabel = createdAt
    ? new Date(createdAt).toLocaleDateString("zh-CN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  async function handleDeleteAccount() {
    if (
      !window.confirm(
        "确定要永久删除账号吗？\n\n此操作不可逆，将删除你的所有数据（复盘、时间黑洞、任务、账户信息）。\n\n点击「确定」继续，点击「取消」返回。",
      )
    ) {
      return;
    }

    setDeleting(true);
    const result = await deleteAccount();
    if (result.error) {
      setDeleting(false);
      window.alert(result.error);
      return;
    }
    window.location.href = "/auth/login";
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">个人中心</h1>
        <p className="text-sm text-muted-foreground">加载中…</p>
      </div>
    );
  }

  const avatarChar = (nickname || email || "?").charAt(0).toUpperCase();

  return (
    <div className="flex flex-col gap-5 pt-4">
      <h1 className="text-xl font-semibold">个人中心</h1>

      <div className="flex flex-col items-center gap-2 rounded-lg border p-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-semibold text-primary">
          {avatarChar}
        </div>
        <div className="text-lg font-semibold">{nickname || "未设置昵称"}</div>
        <div className="text-sm text-muted-foreground">{email}</div>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border p-4">
        <div className="flex flex-col gap-2">
          <Label>昵称</Label>
          {editing ? (
            <div className="flex gap-2">
              <Input
                value={nicknameInput}
                onChange={(e) => setNicknameInput(e.target.value)}
                placeholder="输入昵称"
              />
              <Button size="sm" onClick={saveNickname}>
                保存
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                取消
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-sm">{nickname || "未设置"}</span>
              <Button size="sm" variant="outline" onClick={startEdit}>
                修改
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">邮箱</span>
          <span className="text-sm">{email}</span>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-muted-foreground">注册时间</span>
          <span className="text-sm">{createdAtLabel || "—"}</span>
        </div>
      </div>

      <LogoutButton />

      <Button
        variant="destructive"
        onClick={handleDeleteAccount}
        disabled={deleting}
        className="w-full"
      >
        {deleting ? "删除中…" : "删除账号"}
      </Button>
    </div>
  );
}
