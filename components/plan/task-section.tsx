"use client";

import { useCallback, useEffect, useState } from "react";
import { Circle, CheckCircle2, Import, Pencil, Plus, Trash2, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TaskForm, type TaskFormData } from "@/components/plan/task-form";
import { ImportTasksDialog } from "@/components/plan/import-tasks-dialog";
import { TaskTimeline, type TimelineTask } from "@/components/plan/task-timeline";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";

type TaskRecord = TaskFormData & { id: string; status: string };

// 三种状态循环：待完成 → 已完成 → 未完成 → 待完成
const STATUS_CYCLE: Record<string, string> = {
  pending: "completed",
  completed: "missed",
  missed: "pending",
};

const PRIORITY_RANK: Record<string, number> = {
  "important-urgent": 0,
  "important-not-urgent": 1,
  "not-important-urgent": 2,
  "not-important-not-urgent": 3,
};

const PRIORITY_BADGE: Record<string, string> = {
  "important-urgent": "bg-red-50 text-red-600",
  "important-not-urgent": "bg-blue-50 text-blue-600",
  "not-important-urgent": "bg-amber-50 text-amber-600",
  "not-important-not-urgent": "bg-slate-100 text-slate-500",
};

function StatusIcon({ status }: { status: string }) {
  if (status === "completed") {
    return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
  }
  if (status === "missed") {
    return <XCircle className="h-5 w-5 text-destructive" />;
  }
  return <Circle className="h-5 w-5 text-muted-foreground" />;
}

export function TaskSection({ date }: { date: string }) {
  const { t } = useI18n();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TaskRecord | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("task_date", date)
      .order("created_at", { ascending: true });
    if (error) {
      setLoadError(true);
      setLoading(false);
      return;
    }
    setTasks((data as TaskRecord[]) ?? []);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  // 已完成排到最后，其余按优先级（高→低）排序
  const sortedTasks = [...tasks].sort((a, b) => {
    const aDone = a.status === "completed" ? 1 : 0;
    const bDone = b.status === "completed" ? 1 : 0;
    if (aDone !== bDone) return aDone - bDone;
    return (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
  });

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // 有时间段的任务，按开始时间排序，用于时间轴
  const timelineTasks: TimelineTask[] = tasks
    .filter((t) => t.start_time != null)
    .sort((a, b) => (a.start_time! < b.start_time! ? -1 : 1))
    .map((t) => ({
      id: t.id,
      title: t.title,
      start_time: t.start_time!,
      end_time: t.end_time,
      status: t.status,
    }));

  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openImport() {
    setImportOpen(true);
  }

  function openEdit(task: TaskRecord) {
    setEditing(task);
    setDialogOpen(true);
  }

  async function handleSave(data: TaskFormData) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let error = null;
    if (editing) {
      const res = await supabase.from("tasks").update(data).eq("id", editing.id);
      error = res.error;
    } else {
      const res = await supabase
        .from("tasks")
        .insert({ user_id: user.id, task_date: date, status: "pending", ...data });
      error = res.error;
    }

    if (error) {
      window.alert(t("common.saveFailed"));
      return;
    }
    setDialogOpen(false);
    load();
  }

  async function cycleStatus(task: TaskRecord) {
    const next = STATUS_CYCLE[task.status];
    const supabase = createClient();
    const { error } = await supabase
      .from("tasks")
      .update({
        status: next,
        completed_at: next === "completed" ? new Date().toISOString() : null,
      })
      .eq("id", task.id);
    if (!error) load();
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t("plan.deleteConfirm"))) return;
    const supabase = createClient();
    await supabase.from("tasks").delete().eq("id", id);
    load();
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-8 w-24" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
        <Skeleton className="h-16 w-full rounded-lg" />
        <Skeleton className="h-16 w-full rounded-lg" />
      </div>
    );
  }

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{t("plan.task")}</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={openImport}>
            <Import className="h-4 w-4" />
            {t("plan.import")}
          </Button>
          <Button variant="outline" size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            {t("plan.addTask")}
          </Button>
        </div>
      </div>

      {tasks.length > 0 && (
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <span className="shrink-0 text-sm text-muted-foreground">
            {completedCount}/{totalCount} · {completionRate}%
          </span>
        </div>
      )}

      {tasks.length === 0 ? (
        <p className="rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">
          {t("plan.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {sortedTasks.map((task) => {
            const completed = task.status === "completed";
            return (
              <li
                key={task.id}
                className="flex items-start gap-3 rounded-lg border p-3"
              >
                <button
                  type="button"
                  onClick={() => cycleStatus(task)}
                  className="mt-0.5 shrink-0"
                  aria-label={t("plan.toggleStatus")}
                >
                  <StatusIcon status={task.status} />
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`truncate font-medium ${
                        completed ? "text-muted-foreground line-through" : ""
                      }`}
                    >
                      {task.title}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                        PRIORITY_BADGE[task.priority] ?? "bg-muted text-muted-foreground"
                      }`}
                    >
                      {t(`prio.${task.priority}`)}
                    </span>
                  </div>
                  {task.description && (
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {task.description}
                    </p>
                  )}
                  {task.start_time && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {task.start_time.slice(0, 5)}
                      {task.end_time ? ` - ${task.end_time.slice(0, 5)}` : ""}
                    </p>
                  )}
                  {task.estimated_duration != null && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("plan.estimated", { minutes: task.estimated_duration })}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(task)}
                    className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={t("common.edit")}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(task.id)}
                    className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                    aria-label={t("common.delete")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <TaskTimeline tasks={timelineTasks} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? t("plan.editTitle") : t("plan.addTitle")}
            </DialogTitle>
          </DialogHeader>
          <TaskForm
            key={editing?.id ?? "new"}
            initial={editing}
            onSave={handleSave}
            onCancel={() => setDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <ImportTasksDialog
        open={importOpen}
        date={date}
        onClose={() => setImportOpen(false)}
        onImported={load}
      />
    </div>
  );
}
