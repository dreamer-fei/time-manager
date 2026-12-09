"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, formatDisplayDate } from "@/lib/date";

export function DateSwitcher({
  date,
  onDateChange,
}: {
  date: string;
  onDateChange: (d: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => onDateChange(addDays(date, -1))}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="前一天"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div className="flex flex-col items-center gap-0.5">
        <input
          type="date"
          value={date}
          onChange={(e) => e.target.value && onDateChange(e.target.value)}
          className="bg-transparent text-center text-base font-medium outline-none"
        />
        <span className="text-xs text-muted-foreground">
          {formatDisplayDate(date)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onDateChange(addDays(date, 1))}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        aria-label="后一天"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
