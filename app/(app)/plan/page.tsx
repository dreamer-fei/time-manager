"use client";

import { useEffect, useState } from "react";
import { DateSwitcher } from "@/components/shared/date-switcher";
import { TaskSection } from "@/components/plan/task-section";
import { todayStr } from "@/lib/date";

export default function PlanPage() {
  const [date, setDate] = useState<string>("");

  useEffect(() => {
    setDate(todayStr());
  }, []);

  if (!date) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">每日计划</h1>
        <p className="text-sm text-muted-foreground">加载中…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-4">
      <h1 className="text-xl font-semibold">每日计划</h1>
      <DateSwitcher date={date} onDateChange={setDate} />
      <TaskSection date={date} />
    </div>
  );
}
