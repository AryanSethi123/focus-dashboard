"use client";

/**
 * HabitRateChart — 14-day area chart showing daily habit-completion %.
 * Uses a smooth emerald gradient fill with animated draw-in.
 */

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_COLORS, AXIS_STYLE, GRID_PROPS } from "./chartTheme";
import { lastNDays, todayISO } from "@/lib/utils";
import type { Habit } from "@/types";

interface DataPoint {
  day:  string;
  date: string;
  rate: number;        // 0-100
}

interface HabitRateChartProps {
  habits:     Habit[];
  seedRates?: Record<string, number>; // date → % (demo data fallback)
}

function formatDay(dateStr: string, isToday: boolean): string {
  if (isToday) return "Today";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function HabitRateChart({ habits, seedRates = {} }: HabitRateChartProps) {
  const today = todayISO();
  const days  = lastNDays(14);

  const data: DataPoint[] = days.map(date => {
    let rate = 0;

    if (habits.length > 0) {
      const done = habits.filter(h => h.completedDates.includes(date)).length;
      rate = Math.round((done / habits.length) * 100);
    } else {
      // Fall back to seed data when there are no real habits yet
      rate = seedRates[date] ?? 0;
    }

    return { day: formatDay(date, date === today), date, rate };
  });

  const nonZero = data.filter(d => d.rate > 0);
  const avg     = nonZero.length
    ? Math.round(nonZero.reduce((s, d) => s + d.rate, 0) / nonZero.length)
    : 0;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="habitAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.emerald} stopOpacity={0.3} />
            <stop offset="75%"  stopColor={CHART_COLORS.emerald} stopOpacity={0.06} />
            <stop offset="100%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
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
          domain={[0, 100]}
          tickFormatter={v => `${v}%`}
          width={32}
          ticks={[0, 25, 50, 75, 100]}
        />

        {/* Average reference line */}
        {avg > 0 && (
          <ReferenceLine
            y={avg}
            stroke={CHART_COLORS.emeraldLight}
            strokeDasharray="4 4"
            strokeOpacity={0.4}
            label={{
              value: `avg ${avg}%`,
              position: "insideTopRight",
              fill: CHART_COLORS.muted,
              fontSize: 9,
              fontFamily: "monospace",
            }}
          />
        )}

        <Tooltip
          cursor={{ stroke: CHART_COLORS.emerald, strokeWidth: 1, strokeDasharray: "4 4", strokeOpacity: 0.4 }}
          content={<ChartTooltip unit="%" />}
        />

        <Area
          type="monotone"
          dataKey="rate"
          name="Completion"
          stroke={CHART_COLORS.emerald}
          strokeWidth={2}
          fill="url(#habitAreaGrad)"
          dot={false}
          activeDot={{
            r:           4,
            fill:        CHART_COLORS.emerald,
            stroke:      CHART_COLORS.surface,
            strokeWidth: 2,
          }}
          isAnimationActive
          animationDuration={1000}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
