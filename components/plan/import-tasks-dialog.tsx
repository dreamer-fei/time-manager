"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import { formatDisplayDate } from "@/lib/date";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

type PastTask = {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  estimated_duration: number | null;
  start_time: string | null;
  end_time: string | null;
  task_date: string;
};

const PRIORITY_BADGE: Record<string, string> = {
  "important-urgent": "bg-red-50 text-red-600",
  "important-not-urgent": "bg-blue-50 text-blue-600",
  "not-important-urgent": "bg-amber-50 text-amber-600",
  "not-important-not-urgent": "bg-slate-100 text-slate-500",
};

export function ImportTasksDialog({
  open,
  date,
  onClose,
  onImported,
}: {
  open: boolean;
  date: string;
  onClose: () => void;
  onImported: () => void;
}) {
  const { t, lang } = useI18n();
  const [tasks, setTasks] = useState<PastTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setLoadError(false);
    setSelected([]);

    const supabase = createClient();
    supabase
      .from("tasks")
      .select(
        "id,title,description,priority,estimated_duration,start_time,end_time,task_date",
      )
      .lt("task_date", date)
      .neq("status", "completed")
      .order("task_date", { ascending: false })
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          setLoadError(true);
        } else {
          setTasks((data as PastTask[]) ?? []);
        }
        setLoading(false);
      });
  }, [open, date]);

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleImport() {
    if (selected.length === 0 || importing) return;
    setImporting(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setImporting(false);
      return;
    }

    const rows = tasks
      .filter((task) => selected.includes(task.id))
      .map((task) => ({
        user_id: user.id,
        task_date: date,
        title: task.title,
        description: task.description,
        priority: task.priority,
        estimated_duration: task.estimated_duration,
        start_time: task.start_time,
        end_time: task.end_time,
        status: "pending",
      }));

    const { error } = await supabase.from("tasks").insert(rows);
    setImporting(false);

    if (error) {
      window.alert(t("common.saveFailed"));
      return;
    }
    onImported();
    onClose();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) onClose();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("plan.importTitle")}</DialogTitle>
        </DialogHeader>

        <p className="text-sm text-muted-foreground">{t("plan.importDesc")}</p>

        {loading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
            <Skeleton className="h-14 w-full rounded-lg" />
          </div>
        ) : loadError ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {t("common.loadFailed")}
          </p>
        ) : tasks.length === 0 ? (
          <p className="rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">
            {t("plan.importEmpty")}
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {tasks.map((task) => {
              const isSelected = selected.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => toggle(task.id)}
                  className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-muted-foreground/40"
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-medium">{task.title}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                          PRIORITY_BADGE[task.priority] ??
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t(`prio.${task.priority}`)}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDisplayDate(task.task_date, lang)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex gap-3 pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1"
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={selected.length === 0 || importing}
            className="flex-1"
          >
            {importing
              ? t("plan.importing")
              : t("plan.importConfirm", { n: selected.length })}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
