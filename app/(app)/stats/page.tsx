"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TIME_WASTE_CATEGORIES } from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import {
  addDays,
  endOfMonth,
  parseDateStr,
  startOfMonth,
  startOfWeek,
  todayStr,
  weekdayLabel,
} from "@/lib/date";
import { useI18n } from "@/lib/i18n";
import dynamic from "next/dynamic";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";

// Recharts 体积较大，按需懒加载
const TimeWastePie = dynamic(
  () => import("@/components/review/time-waste-pie").then((m) => m.TimeWastePie),
  { ssr: false, loading: () => <Skeleton className="h-44 w-full rounded-lg" /> },
);
const WasteTrend = dynamic(
  () => import("@/components/stats/waste-trend").then((m) => m.WasteTrend),
  { ssr: false, loading: () => <Skeleton className="h-40 w-full rounded-lg" /> },
);

type Period = "week" | "month";

type TaskRow = { task_date: string; status: string };
type WasteRow = {
  record_date: string;
  duration_minutes: number;
  category: string;
};

export default function StatsPage() {
  const { lang, t } = useI18n();
  const [period, setPeriod] = useState<Period>("week");
  const [today, setToday] = useState("");
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [waste, setWaste] = useState<WasteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    setToday(todayStr());
  }, []);

  const range = useMemo(() => {
    if (!today) return null;
    if (period === "week") {
      const start = startOfWeek(today);
      return { start, end: addDays(start, 6) };
    }
    return { start: startOfMonth(today), end: endOfMonth(today) };
  }, [today, period]);

  useEffect(() => {
    if (!range) return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setLoadError(false);
      const supabase = createClient();
      const [tasksRes, wasteRes] = await Promise.all([
        supabase
          .from("tasks")
          .select("task_date, status")
          .gte("task_date", range.start)
          .lte("task_date", range.end),
        supabase
          .from("time_waste_records")
          .select("record_date, duration_minutes, category")
          .gte("record_date", range.start)
          .lte("record_date", range.end),
      ]);

      if (cancelled) return;
      if (tasksRes.error || wasteRes.error) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      setTasks((tasksRes.data as TaskRow[]) ?? []);
      setWaste((wasteRes.data as WasteRow[]) ?? []);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [range, reloadKey]);

  const taskTotal = tasks.length;
  const taskCompleted = tasks.filter(
    (t) => t.status === "completed" && t.task_date <= today,
  ).length;
  const taskRate =
    taskTotal > 0 ? Math.round((taskCompleted / taskTotal) * 100) : 0;

  const wasteTotal = waste.reduce((s, w) => s + w.duration_minutes, 0);

  const pieData = TIME_WASTE_CATEGORIES.map((c) => ({
    name: t(`cat.${c.value}`),
    value: waste
      .filter((w) => w.category === c.value)
      .reduce((s, w) => s + w.duration_minutes, 0),
    color: c.color,
  })).filter((d) => d.value > 0);

  const trendData = useMemo(() => {
    if (!range) return [];
    const byDate = new Map<string, number>();
    for (const w of waste) {
      byDate.set(w.record_date, (byDate.get(w.record_date) ?? 0) + w.duration_minutes);
    }
    const data: { label: string; minutes: number }[] = [];
    let d = range.start;
    while (d <= range.end) {
      data.push({
        label:
          period === "week"
            ? weekdayLabel(d, lang)
            : String(parseDateStr(d).getDate()),
        minutes: byDate.get(d) ?? 0,
      });
      d = addDays(d, 1);
    }
    return data;
  }, [range, waste, period, lang]);

  if (!today) {
    return (
      <div className="flex flex-col gap-4 pt-4">
        <h1 className="text-xl font-semibold">{t("stats.title")}</h1>
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 pt-4">
      <h1 className="text-xl font-semibold">{t("stats.title")}</h1>

      <div className="flex rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() => setPeriod("week")}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
            period === "week" ? "bg-background shadow-sm" : "text-muted-foreground"
          }`}
        >
          {t("stats.week")}
        </button>
        <button
          type="button"
          onClick={() => setPeriod("month")}
          className={`flex-1 rounded-md py-1.5 text-sm font-medium transition-colors ${
            period === "month" ? "bg-background shadow-sm" : "text-muted-foreground"
          }`}
        >
          {t("stats.month")}
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col gap-5">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      ) : loadError ? (
        <ErrorState onRetry={() => setReloadKey((k) => k + 1)} />
      ) : (
        <>
          <section className="flex flex-col gap-2 rounded-lg border p-4">
            <h2 className="text-sm font-medium text-muted-foreground">
              {t("stats.taskCompletion")}
            </h2>
            {taskTotal === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t(period === "week" ? "stats.noTasksWeek" : "stats.noTasksMonth")}
              </p>
            ) : (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-semibold">{taskRate}%</span>
                  <span className="text-sm text-muted-foreground">
                    {t("stats.done", { done: taskCompleted, total: taskTotal })}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${taskRate}%` }}
                  />
                </div>
              </>
            )}
          </section>

          <section className="flex flex-col gap-3 rounded-lg border p-4">
            <h2 className="text-sm font-medium text-muted-foreground">
              {t("stats.waste")}
            </h2>
            {wasteTotal === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t(period === "week" ? "stats.noWasteWeek" : "stats.noWasteMonth")}
              </p>
            ) : (
              <>
                <p className="text-sm">
                  {t(period === "week" ? "stats.totalWeek" : "stats.totalMonth")}：
                  <span className="font-medium">{formatDuration(wasteTotal, lang)}</span>
                </p>
                <TimeWastePie data={pieData} />
                <WasteTrend data={trendData} />
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
