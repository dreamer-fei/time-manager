"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type SaveStatus = "idle" | "saving" | "saved" | "error";

export function ReviewEditor({ date }: { date: string }) {
  const [goodThings, setGoodThings] = useState("");
  const [improvements, setImprovements] = useState("");
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [loading, setLoading] = useState(true);

  // 切换日期时，加载该日期的复盘内容
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setStatus("idle");

    (async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("daily_reviews")
        .select("good_things, improvements")
        .eq("review_date", date)
        .maybeSingle();

      if (cancelled) return;
      setGoodThings(data?.good_things ?? "");
      setImprovements(data?.improvements ?? "");
      setDirty(false);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [date]);

  // 内容变化后，停顿 0.8 秒自动保存
  useEffect(() => {
    if (!dirty) return;
    setStatus("saving");

    const timer = setTimeout(async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("daily_reviews")
        .upsert(
          {
            user_id: user.id,
            review_date: date,
            good_things: goodThings,
            improvements: improvements,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,review_date" },
        );

      setStatus(error ? "error" : "saved");
      if (!error) setDirty(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [goodThings, improvements, dirty, date]);

  if (loading) {
    return <p className="py-8 text-center text-sm text-muted-foreground">加载中…</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>今天做得比较好的地方</Label>
        <Textarea
          value={goodThings}
          onChange={(e) => {
            setGoodThings(e.target.value);
            setDirty(true);
            setStatus("saving");
          }}
          placeholder="今天有哪些事情值得肯定？无论大小，都可以记录下来。"
          rows={5}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>明天还可以改进的地方</Label>
        <Textarea
          value={improvements}
          onChange={(e) => {
            setImprovements(e.target.value);
            setDirty(true);
            setStatus("saving");
          }}
          placeholder="今天有哪些事情没有做好？明天可以怎样做得更好？"
          rows={5}
        />
      </div>

      <p className="text-right text-xs text-muted-foreground">
        {status === "saving" && "保存中…"}
        {status === "saved" && "已保存 ✓"}
        {status === "error" && "保存失败，请检查网络后重新输入"}
      </p>
    </div>
  );
}
