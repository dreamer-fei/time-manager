"use client";

import { useEffect, useState } from "react";
import { DateSwitcher } from "@/components/shared/date-switcher";
import { TaskSection } from "@/components/plan/task-section";
import { todayStr } from "@/lib/date";
import { useI18n } from "@/lib/i18n";

export default function PlanPage() {
  const { t } = useI18n();
  const [date, setDate] = useState<string>("");

  useEffect(() => {
    setDate(todayStr());
  }, []);

  if (!date) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">{t("plan.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-4">
      <h1 className="text-xl font-semibold">{t("plan.title")}</h1>
      <DateSwitcher date={date} onDateChange={setDate} />
      <TaskSection date={date} />
    </div>
  );
}
