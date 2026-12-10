"use client";

import { useEffect, useState } from "react";
import { DateSwitcher } from "@/components/shared/date-switcher";
import { ReviewEditor } from "@/components/review/review-editor";
import { TimeWasteSection } from "@/components/review/time-waste-section";
import { todayStr } from "@/lib/date";
import { useI18n } from "@/lib/i18n";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReviewPage() {
  const { t } = useI18n();
  const [date, setDate] = useState<string>("");
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    setDate(todayStr());
  }, []);

  if (!date) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">{t("review.title")}</h1>
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">{t("review.title")}</h1>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            reviewed
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {reviewed ? t("review.reviewed") : t("review.notReviewed")}
        </span>
      </div>
      <DateSwitcher date={date} onDateChange={setDate} />
      <ReviewEditor date={date} onReviewedChange={setReviewed} />

      <div className="my-2 h-px bg-border" />

      <TimeWasteSection date={date} />
    </div>
  );
}
