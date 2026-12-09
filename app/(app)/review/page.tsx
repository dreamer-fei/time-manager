"use client";

import { useEffect, useState } from "react";
import { DateSwitcher } from "@/components/shared/date-switcher";
import { ReviewEditor } from "@/components/review/review-editor";
import { TimeWasteSection } from "@/components/review/time-waste-section";
import { todayStr } from "@/lib/date";

export default function ReviewPage() {
  const [date, setDate] = useState<string>("");

  // 只在客户端计算「今天」，避免服务器预渲染时读取当前时间
  useEffect(() => {
    setDate(todayStr());
  }, []);

  if (!date) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">每日回顾</h1>
        <p className="text-sm text-muted-foreground">加载中…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-4">
      <h1 className="text-xl font-semibold">每日回顾</h1>
      <DateSwitcher date={date} onDateChange={setDate} />
      <ReviewEditor date={date} />

      <div className="my-2 h-px bg-border" />

      <TimeWasteSection date={date} />
    </div>
  );
}
