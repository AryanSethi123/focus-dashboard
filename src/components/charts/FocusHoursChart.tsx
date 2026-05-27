"use client";

/**
 * FocusHoursChart — 14-day bar chart of daily focus minutes.
 * Bars use a violet→indigo gradient; today's bar is brighter.
 * Animated on mount via Recharts isAnimationActive.
 */

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_COLORS, AXIS_STYLE, GRID_PROPS } from "./chartTheme";
import { lastNDays, todayISO } from "@/lib/utils";

interface DataPoint {
  day:          string;   // "May 20"
  date:         string;   // YYYY-MM-DD
  minutes:      number;
  hours:        string;   // "1.2"
  isToday:      boolean;
}

interface FocusHoursChartProps {
  focusHistory: Record<string, number>; // date → minutes
}

// Format a date string as "May 20" or "Today"
function formatDay(dateStr: string, isToday: boolean): string {
  if (isToday) return "Today";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function FocusHoursChart({ focusHistory }: FocusHoursChartProps) {
  const today = todayISO();
  const days  = lastNDays(14);

  const data: DataPoint[] = days.map(date => {
    const minutes = focusHistory[date] ?? 0;
    return {
      day:     formatDay(date, date === today),
      date,
      minutes,
      hours:   (minutes / 60).toFixed(1),
      isToday: date === today,
    };
  });

  // Average focus across non-zero days (reference line)
  const nonZero = data.filter(d => d.minutes > 0);
  const avg     = nonZero.length
    ? nonZero.reduce((s, d) => s + d.minutes, 0) / nonZero.length
    : 0;

  const gradientId = "focusBarGrad";

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barCategoryGap="35%" margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        {/* Gradient definition */}
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.violet}      stopOpacity={0.95} />
            <stop offset="100%" stopColor={CHART_COLORS.violetLight}  stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="focusBarGradMuted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.violet}     stopOpacity={0.35} />
            <stop offset="100%" stopColor={CHART_COLORS.violet}     stopOpacity={0.1} />
          </linearGradient>
        </defs>

        <CartesianGrid {...GRID_PROPS} />

        <XAxis
          dataKey="day"
          {...AXIS_STYLE}
          interval="preserveStartEnd"
          minTickGap={20}
        />
        <YAxis
          {...AXIS_STYLE}
          tickFormatter={v => `${Math.round(v / 60)}h`}
          width={28}
        />

        {/* Average reference line */}
        {avg > 0 && (
          <ReferenceLine
            y={avg}
            stroke={CHART_COLORS.violetLight}
            strokeDasharray="4 4"
            strokeOpacity={0.4}
            label={{
              value: `avg ${Math.round(avg)}m`,
              position: "insideTopRight",
              fill: CHART_COLORS.muted,
              fontSize: 9,
              fontFamily: "monospace",
            }}
          />
        )}

        <Tooltip
          cursor={{ fill: CHART_COLORS.cursor, radius: 4 }}
          content={
            <ChartTooltip
              formatter={(v, name) =>
                name === "Focus"
                  ? `${v}m (${(v / 60).toFixed(1)}h)`
                  : `${v}`
              }
            />
          }
        />

        <Bar
          dataKey="minutes"
          name="Focus"
          radius={[4, 4, 0, 0]}
          maxBarSize={32}
          isAnimationActive
          animationDuration={900}
          animationEasing="ease-out"
        >
          {data.map((entry) => (
            <Cell
              key={entry.date}
              fill={entry.isToday
                ? `url(#${gradientId})`
                : "url(#focusBarGradMuted)"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
