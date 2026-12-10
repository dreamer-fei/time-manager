"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { TIME_WASTE_CATEGORIES } from "@/lib/constants";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type TimeWasteFormData = {
  activity_name: string;
  category: string;
  start_time: string | null;
  end_time: string | null;
  duration_minutes: number;
  note: string | null;
};

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function TimeWasteForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: TimeWasteFormData | null;
  onSave: (data: TimeWasteFormData) => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const [activityName, setActivityName] = useState(initial?.activity_name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "social");
  const [startTime, setStartTime] = useState(
    initial?.start_time?.slice(0, 5) ?? "",
  );
  const [endTime, setEndTime] = useState(initial?.end_time?.slice(0, 5) ?? "");
  const [duration, setDuration] = useState(
    initial ? String(initial.duration_minutes) : "",
  );
  const [note, setNote] = useState(initial?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const hasBothTimes = startTime !== "" && endTime !== "";
  const autoDuration =
    hasBothTimes ? timeToMinutes(endTime) - timeToMinutes(startTime) : null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!activityName.trim()) {
      setError(t("waste.errActivity"));
      return;
    }
    if (hasBothTimes && autoDuration !== null && autoDuration <= 0) {
      setError(t("waste.errTime"));
      return;
    }
    const finalDuration =
      hasBothTimes && autoDuration !== null && autoDuration > 0
        ? autoDuration
        : Number(duration);
    if (!finalDuration || finalDuration <= 0) {
      setError(t("waste.errDuration"));
      return;
    }

    onSave({
      activity_name: activityName.trim(),
      category,
      start_time: startTime || null,
      end_time: endTime || null,
      duration_minutes: finalDuration,
      note: note.trim() || null,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label>{t("waste.activityName")} *</Label>
        <Input
          value={activityName}
          onChange={(e) => setActivityName(e.target.value)}
          placeholder={t("waste.activityPlaceholder")}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label>{t("waste.category")} *</Label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm outline-none transition-colors focus-visible:ring-1 focus-visible:ring-ring"
        >
          {TIME_WASTE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {t(`cat.${c.value}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2">
          <Label>{t("waste.startTime")}</Label>
          <Input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>{t("waste.endTime")}</Label>
          <Input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
        </div>
      </div>

      {hasBothTimes && autoDuration !== null && autoDuration > 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("waste.autoDuration", { minutes: autoDuration })}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <Label>{t("waste.duration")} *</Label>
          <Input
            type="number"
            min={0}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder={t("waste.durationPlaceholder")}
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label>{t("waste.note")}</Label>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t("waste.notePlaceholder")}
          rows={2}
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
