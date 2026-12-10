"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Label } from "@/components/ui/label";
import { ItemList } from "@/components/review/item-list";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";

type SaveStatus = "idle" | "saving" | "saved" | "error";

/** 把条目数组序列化成 JSON 字符串存储（过滤掉空条目） */
function serializeItems(items: string[]): string {
  const nonEmpty = items.filter((s) => s.trim() !== "");
  return JSON.stringify(nonEmpty);
}

/** 从存储的 JSON 字符串解析回条目数组（兼容旧的纯文本格式） */
function parseItems(raw: string | null | undefined): string[] {
  if (!raw) return [""];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const items = parsed.filter(
        (x): x is string => typeof x === "string" && x.trim() !== "",
      );
      return items.length > 0 ? items : [""];
    }
  } catch {
    // 旧格式：纯文本，当作单条
  }
  return raw.trim() ? [raw] : [""];
}

export function ReviewEditor({
  date,
  onReviewedChange,
}: {
  date: string;
  onReviewedChange?: (reviewed: boolean) => void;
}) {
  const { t } = useI18n();
  const [goodItems, setGoodItems] = useState<string[]>([""]);
  const [improveItems, setImproveItems] = useState<string[]>([""]);
  const [dirty, setDirty] = useState(false);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // 切换日期时，加载该日期的复盘内容
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setStatus("idle");
    setLoadError(false);

    (async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("daily_reviews")
        .select("good_things, improvements")
        .eq("review_date", date)
        .maybeSingle();

      if (cancelled) return;
      if (error) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      setGoodItems(parseItems(data?.good_things));
      setImproveItems(parseItems(data?.improvements));
      setDirty(false);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [date, reloadKey]);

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
            good_things: serializeItems(goodItems),
            improvements: serializeItems(improveItems),
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,review_date" },
        );

      setStatus(error ? "error" : "saved");
      if (!error) setDirty(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [goodItems, improveItems, dirty, date]);

  // 把「是否已复盘」状态报告给父组件（用于顶部徽标）
  useEffect(() => {
    if (loading) return;
    const hasContent =
      goodItems.some((s) => s.trim() !== "") ||
      improveItems.some((s) => s.trim() !== "");
    onReviewedChange?.(hasContent);
  }, [goodItems, improveItems, loading, onReviewedChange]);

  if (loading) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label>{t("review.highlight")}</Label>
        <ItemList
          items={goodItems}
          onChange={(items) => {
            setGoodItems(items);
            setDirty(true);
            setStatus("saving");
          }}
          placeholder={t("review.highlightPlaceholder")}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("review.improve")}</Label>
        <ItemList
          items={improveItems}
          onChange={(items) => {
            setImproveItems(items);
            setDirty(true);
            setStatus("saving");
          }}
          placeholder={t("review.improvePlaceholder")}
        />
      </div>

      <p className="text-right text-xs text-muted-foreground">
        {status === "saving" && t("common.saving")}
        {status === "saved" && t("common.saved")}
        {status === "error" && t("common.saveFailed")}
      </p>
    </div>
  );
}
