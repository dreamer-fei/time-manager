"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Circle,
  CheckCircle2,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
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
import { TaskTimeline, type TimelineTask } from "@/components/plan/task-timeline";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";

type TaskRecord = TaskFormData & {
  id: string;
  status: string;
  sort_order?: number | null;
  created_at?: string | null;
};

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

// 优先级相同则按创建时间稳定排序
function priorityCompare(a: TaskRecord, b: TaskRecord): number {
  const diff =
    (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1);
  if (diff !== 0) return diff;
  return (a.created_at ?? "").localeCompare(b.created_at ?? "");
}

// 排序规则：
// 1) 只要有任何任务带 sort_order（用户手动拖过），就按 sort_order 排序，
//    新任务（无 sort_order）排在手动排过的任务后面，新任务之间按优先级。
// 2) 全部没有 sort_order（未拖过）→ 默认：已完成沉底，其余按优先级（重要且紧急在前）。
function compareTasks(a: TaskRecord, b: TaskRecord): number {
  const aOrder = a.sort_order ?? null;
  const bOrder = b.sort_order ?? null;
  const hasCustom = aOrder != null || bOrder != null;

  if (hasCustom) {
    if (aOrder != null && bOrder != null) return aOrder - bOrder;
    if (aOrder != null) return -1;
    if (bOrder != null) return 1;
    return priorityCompare(a, b);
  }

  const aDone = a.status === "completed" ? 1 : 0;
  const bDone = b.status === "completed" ? 1 : 0;
  if (aDone !== bDone) return aDone - bDone;
  return priorityCompare(a, b);
}

function SortableTaskItem({
  task,
  onToggleStatus,
  onEdit,
  onDelete,
}: {
  task: TaskRecord;
  onToggleStatus: (task: TaskRecord) => void;
  onEdit: (task: TaskRecord) => void;
  onDelete: (id: string) => void;
}) {
  const { t } = useI18n();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const completed = task.status === "completed";

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-start gap-2 rounded-lg border bg-background p-3 ${
        isDragging ? "relative z-10 border-primary shadow-lg" : ""
      }`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        {...attributes}
        {...listeners}
        className="mt-1 shrink-0 cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
        aria-label={t("plan.dragHandle")}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={() => onToggleStatus(task)}
        className="mt-0.5 shrink-0"
        aria-label={t("plan.toggleStatus")}
      >
        <StatusIcon status={task.status} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`min-w-0 truncate font-medium ${
              completed ? "text-muted-foreground line-through" : ""
            }`}
          >
            {task.title}
          </span>
          <span
            className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${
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
          onClick={() => onEdit(task)}
          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          aria-label={t("common.edit")}
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
          aria-label={t("common.delete")}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

export function TaskSection({ date }: { date: string }) {
  const { t } = useI18n();
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TaskRecord | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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

  // 排序（手动顺序 > 默认优先级顺序）
  const sortedTasks = [...tasks].sort(compareTasks);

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

  // 把新顺序写回数据库：按数组下标 0..n-1 写入 sort_order
  async function persistOrder(ordered: TaskRecord[]) {
    const supabase = createClient();
    const results = await Promise.all(
      ordered.map((task, i) =>
        supabase.from("tasks").update({ sort_order: i }).eq("id", task.id),
      ),
    );
    if (results.some((r) => r.error)) {
      window.alert(t("plan.reorderFailed"));
      load();
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sortedTasks.findIndex((t) => t.id === active.id);
    const newIndex = sortedTasks.findIndex((t) => t.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reordered = arrayMove(sortedTasks, oldIndex, newIndex).map(
      (task, i) => ({ ...task, sort_order: i }),
    );

    // 先本地立刻生效，再后台保存
    setTasks((prev) =>
      prev.map((t) => reordered.find((r) => r.id === t.id) ?? t),
    );
    persistOrder(reordered);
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
        <Button variant="outline" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          {t("plan.addTask")}
        </Button>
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
        <>
          {tasks.length > 1 && (
            <p className="text-xs text-muted-foreground">{t("plan.dragHint")}</p>
          )}
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={sortedTasks.map((t) => t.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul className="flex flex-col gap-2">
                {sortedTasks.map((task) => (
                  <SortableTaskItem
                    key={task.id}
                    task={task}
                    onToggleStatus={cycleStatus}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        </>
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
    </div>
  );
}
