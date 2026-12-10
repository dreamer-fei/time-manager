"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { TASK_PRIORITIES } from "@/lib/constants";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type TaskFormData = {
  title: string;
  description: string | null;
  priority: string;
  estimated_duration: number | null;
  start_time: string | null;
  end_time: string | null;
};

export function TaskForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: TaskFormData | null;
  onSave: (data: TaskFormData) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [priority, setPriority] = useState(
    initial?.priority ?? "important-not-urgent",
  );
  const [estimatedDuration, setEstimatedDuration] = useState(
    initial?.estimated_duration != null ? String(initial.estimated_duration) : "",
  );
  const [startTime, setStartTime] = useState(
    initial?.start_time?.slice(0, 5) ?? "",
  );
  const [endTime, setEndTime] = useState(initial?.end_time?.slice(0, 5) ?? "");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError(t("plan.errTaskName"));
      return;
    }
    if (estimatedDuration && Number(estimatedDuration) <= 0) {
      setError(t("plan.errDuration"));
      return;
    }
    if (startTime && endTime && endTime <= startTime) {
      setError(t("plan.errTime"));
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim() || null,
      priority,
      estimated_duration: estimatedDuration ? Number(estimatedDuration) : null,
      start_time: startTime || null,
      end_time: endTime || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>{t("plan.taskName")} *</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("plan.taskNamePlaceholder")}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("plan.taskDesc")}</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={t("plan.descPlaceholder")}
          rows={2}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("plan.priority")}</Label>
        <div className="flex flex-col gap-2">
          {TASK_PRIORITIES.map((p) => {
            const selected = priority === p.value;
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={`flex items-center gap-2 rounded-lg border p-3 text-left transition-colors ${
                  selected
                    ? "border-primary bg-primary/5"
                    : "border-input hover:bg-muted/50"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    selected ? "border-primary" : "border-muted-foreground/40"
                  }`}
                >
                  {selected && <span className="h-2 w-2 rounded-full bg-primary" />}
                </span>
                <span className="text-sm font-medium">{t(`prio.${p.value}`)}</span>
                <span className="text-xs text-muted-foreground">
                  {t(`prioNote.${p.value}`)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("plan.timeSlot")}</Label>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{t("plan.startTime")}</span>
            <Input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{t("plan.endTime")}</span>
            <Input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{t("plan.timeHint")}</p>
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("plan.estimatedDuration")}</Label>
        <Input
          type="number"
          min={0}
          value={estimatedDuration}
          onChange={(e) => setEstimatedDuration(e.target.value)}
          placeholder={t("plan.optionalPlaceholder")}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex gap-3">
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          {t("common.cancel")}
        </Button>
        <Button type="submit" className="flex-1">
          {t("common.save")}
        </Button>
      </div>
    </form>
  );
}
