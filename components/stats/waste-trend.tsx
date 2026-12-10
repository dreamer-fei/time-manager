"use client";

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDuration } from "@/lib/format";
import { useI18n } from "@/lib/i18n";

export type TrendDatum = {
  label: string;
  minutes: number;
};

export function WasteTrend({ data }: { data: TrendDatum[] }) {
  const { lang, t } = useI18n();

  return (
    <div className="h-40 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -20, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 10 }}
            interval="preserveStartEnd"
          />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
          <Tooltip
            formatter={(value) => [formatDuration(Number(value), lang), t("chart.duration")]}
          />
          <Bar dataKey="minutes" fill="#257de0" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
