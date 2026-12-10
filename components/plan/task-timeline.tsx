"use client";

import { AlertCircle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export type TimelineTask = {
  id: string;
  title: string;
  start_time: string;
  end_time: string | null;
  status: string;
};

/** 找出时间上相互重叠的任务（需要同时有开始和结束时间） */
function findOverlaps(tasks: TimelineTask[]): Set<string> {
  const overlapping = new Set<string>();
  for (let i = 0; i < tasks.length; i++) {
    for (let j = i + 1; j < tasks.length; j++) {
      const a = tasks[i];
      const b = tasks[j];
      if (
        a.end_time &&
        b.end_time &&
        a.start_time < b.end_time &&
        b.start_time < a.end_time
      ) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
  }
  return overlapping;
}

export function TaskTimeline({ tasks }: { tasks: TimelineTask[] }) {
  const { t } = useI18n();
  if (tasks.length === 0) return null;
  const overlapping = findOverlaps(tasks);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-muted-foreground">{t("plan.timeline")}</h3>
      <div className="flex flex-col">
        {tasks.map((task, i) => (
          <div key={task.id} className="flex gap-3 pb-4 last:pb-0">
            <div className="flex flex-col items-center">
              <span
                className={`mt-0.5 h-3 w-3 shrink-0 rounded-full border-2 ${
                  task.status === "completed"
                    ? "border-emerald-500 bg-emerald-500"
                    : "border-primary bg-background"
                }`}
              />
              {i < tasks.length - 1 && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className="flex-1 pb-0.5">
              <div className="text-xs tabular-nums text-muted-foreground">
                {task.start_time.slice(0, 5)}
                {task.end_time ? ` - ${task.end_time.slice(0, 5)}` : ""}
              </div>
              <div className="mt-0.5 flex items-center gap-2">
                <span
                  className={`font-medium ${
                    task.status === "completed"
                      ? "text-muted-foreground line-through"
                      : ""
                  }`}
                >
                  {task.title}
                </span>
                {overlapping.has(task.id) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600">
                    <AlertCircle className="h-3 w-3" />
                    {t("plan.overlap")}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
