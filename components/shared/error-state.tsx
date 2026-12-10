"use client";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

/** 加载失败时显示的通用状态：提示 + 重试按钮 */
export function ErrorState({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <p className="text-sm text-muted-foreground">{t("common.loadFailed")}</p>
      <Button variant="outline" size="sm" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
}
