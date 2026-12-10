"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { TIME_WASTE_CATEGORIES } from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  TimeWasteForm,
  type TimeWasteFormData,
} from "@/components/review/time-waste-form";
import dynamic from "next/dynamic";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";

// Recharts 体积较大，按需懒加载（只在要画图时才下载）
const TimeWastePie = dynamic(
  () => import("@/components/review/time-waste-pie").then((m) => m.TimeWastePie),
  { ssr: false, loading: () => <Skeleton className="h-44 w-full rounded-lg" /> },
);

type TimeWasteRecord = TimeWasteFormData & { id: string };

export function TimeWasteSection({ date }: { date: string }) {
  const { lang, t } = useI18n();
  const [records, setRecords] = useState<TimeWasteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<TimeWasteRecord | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("time_waste_records")
      .select("*")
      .eq("record_date", date)
      .order("created_at", { ascending: true });
    if (error) {
      setLoadError(true);
      setLoading(false);
      return;
    }
    setRecords((data as TimeWasteRecord[]) ?? []);
    setLoading(false);
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  const totalMinutes = records.reduce((sum, r) => sum + r.duration_minutes, 0);

  const pieData = TIME_WASTE_CATEGORIES.map((c) => ({
    name: t(`cat.${c.value}`),
    value: records
      .filter((r) => r.category === c.value)
      .reduce((sum, r) => sum + r.duration_minutes, 0),
    color: c.color,
  })).filter((d) => d.value > 0);

  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }

  function openEdit(record: TimeWasteRecord) {
    setEditing(record);
    setDialogOpen(true);
  }

  async function handleSave(data: TimeWasteFormData) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let error = null;
    if (editing) {
      const res = await supabase
        .from("time_waste_records")
        .update(data)
        .eq("id", editing.id);
      error = res.error;
    } else {
      const res = await supabase
        .from("time_waste_records")
        .insert({ user_id: user.id, record_date: date, ...data });
      error = res.error;
    }

    if (error) {
      window.alert(t("common.saveFailed"));
      return;
    }
    setDialogOpen(false);
    load();
  }

  async function handleDelete(id: string) {
    if (!window.confirm(t("waste.deleteConfirm"))) return;
    const supabase = createClient();
    await supabase.from("time_waste_records").delete().eq("id", id);
    load();
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-8 w-16" />
        </div>
        <Skeleton className="h-20 w-full rounded-lg" />
        <Skeleton className="h-20 w-full rounded-lg" />
      </div>
    );
  }

  if (loadError) {
    return <ErrorState onRetry={load} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">{t("waste.title")}</h2>
        <Button variant="outline" size="sm" onClick={openAdd}>
          <Plus className="h-4 w-4" />
          {t("waste.record")}
        </Button>
      </div>

      {records.length === 0 ? (
        <p className="rounded-lg border border-dashed py-6 text-center text-sm text-muted-foreground">
          {t("waste.empty")}
        </p>
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {records.map((r) => (
              <li
                key={r.id}
                className="flex items-start gap-2 rounded-lg border p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate font-medium">{r.activity_name}</span>
                    <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                      {t(`cat.${r.category}`)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {formatDuration(r.duration_minutes, lang)}
                    {r.start_time && r.end_time
                      ? ` · ${r.start_time.slice(0, 5)}–${r.end_time.slice(0, 5)}`
                      : ""}
                  </p>
                  {r.note && (
                    <p className="mt-1 text-sm text-muted-foreground">{r.note}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label={t("common.edit")}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(r.id)}
                    className="rounded p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                    aria-label={t("common.delete")}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted-foreground">
            {t("waste.total")}：
            <span className="font-medium text-foreground">
              {formatDuration(totalMinutes, lang)}
            </span>
          </p>

          <TimeWastePie data={pieData} />
        </>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? t("waste.editTitle") : t("waste.addTitle")}
            </DialogTitle>
          </DialogHeader>
          <TimeWasteForm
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
