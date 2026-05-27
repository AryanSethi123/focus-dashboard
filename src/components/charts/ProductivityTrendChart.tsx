"use client";

/**
 * ProductivityTrendChart — 28-day composed chart.
 *
 * Renders a scored "productivity index" (0-100) as a smooth line with
 * gradient area fill, overlaid with a translucent bar showing raw
 * focus minutes as a secondary axis reference.
 *
 * Score formula:
 *   score = (habitRate × 0.40) + (goalRate × 0.35) + (focusScore × 0.25)
 *   where focusScore = clamp(focusMinutes / 90 × 100, 0, 100)
 */

import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_COLORS, AXIS_STYLE, GRID_PROPS } from "./chartTheme";
import { lastNDays, todayISO } from "@/lib/utils";
import type { Habit, Goal } from "@/types";
import type { SeedEntry } from "@/lib/seedData";

interface DataPoint {
  day:   string;
  date:  string;
  score: number;
  focus: number;   // raw minutes (secondary bars)
}

interface ProductivityTrendChartProps {
  habits:       Habit[];
  goals:        Goal[];
  focusHistory: Record<string, number>;
  seedEntries:  SeedEntry[];
}

function formatDay(dateStr: string, isToday: boolean): string {
  if (isToday) return "Today";
  const d = new Date(dateStr + "T00:00:00");
  // Show month label only on 1st of month to save space
  if (d.getDate() === 1) return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return String(d.getDate());
}

function clamp(v: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, v));
}

export function ProductivityTrendChart({
  habits,
  goals,
  focusHistory,
  seedEntries,
}: ProductivityTrendChartProps) {
  const today = todayISO();
  const days  = lastNDays(28);

  // Build a lookup from seed data
  const seedMap: Record<string, SeedEntry> = {};
  seedEntries.forEach(e => { seedMap[e.date] = e; });

  const data: DataPoint[] = days.map(date => {
    const isToday = date === today;

    // ── Habit rate ───────────────────────────────────────────────
    let habitRate = 0;
    if (habits.length > 0) {
      const done = habits.filter(h => h.completedDates.includes(date)).length;
      habitRate = (done / habits.length) * 100;
    } else if (seedMap[date]) {
      habitRate = seedMap[date].habitRate;
    }

    // ── Goal rate ────────────────────────────────────────────────
    let goalRate = 0;
    const dayGoals = goals.filter(g => g.createdAt.startsWith(date));
    if (dayGoals.length > 0) {
      goalRate = (dayGoals.filter(g => g.completed).length / dayGoals.length) * 100;
    } else if (seedMap[date]) {
      goalRate = seedMap[date].goalRate;
    }

    // ── Focus minutes ────────────────────────────────────────────
    let focusMin = focusHistory[date] ?? 0;
    if (focusMin === 0 && seedMap[date]) focusMin = seedMap[date].focusMinutes;

    const focusScore = clamp((focusMin / 90) * 100);
    const score      = Math.round(
      habitRate  * 0.40 +
      goalRate   * 0.35 +
      focusScore * 0.25
    );

    return {
      day:   formatDay(date, isToday),
      date,
      score: isToday && score === 0 ? 0 : score,
      focus: focusMin,
    };
  });

  // 7-day rolling average for the reference line
  const last7    = data.slice(-7).filter(d => d.score > 0);
  const rollingAvg = last7.length
    ? Math.round(last7.reduce((s, d) => s + d.score, 0) / last7.length)
    : 0;

  return (
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={data} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        <defs>
          {/* Score area gradient */}
          <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.violet}  stopOpacity={0.25} />
            <stop offset="70%"  stopColor={CHART_COLORS.violet}  stopOpacity={0.04} />
            <stop offset="100%" stopColor={CHART_COLORS.violet}  stopOpacity={0} />
          </linearGradient>
          {/* Focus bar gradient */}
          <linearGradient id="focusTrendBarGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.blue}  stopOpacity={0.22} />
            <stop offset="100%" stopColor={CHART_COLORS.blue}  stopOpacity={0.04} />
          </linearGradient>
        </defs>

        <CartesianGrid {...GRID_PROPS} />

        <XAxis
          dataKey="day"
          {...AXIS_STYLE}
          interval={3}
          minTickGap={16}
        />
        {/* Left Y-axis: score 0-100 */}
        <YAxis
          yAxisId="score"
          {...AXIS_STYLE}
          domain={[0, 100]}
          tickFormatter={v => `${v}`}
          width={24}
          ticks={[0, 25, 50, 75, 100]}
        />
        {/* Right Y-axis: focus minutes (hidden ticks, just for bars) */}
        <YAxis
          yAxisId="focus"
          orientation="right"
          {...AXIS_STYLE}
          hide
        />

        {/* Rolling-average reference line */}
        {rollingAvg > 0 && (
          <ReferenceLine
            yAxisId="score"
            y={rollingAvg}
            stroke={CHART_COLORS.violetLight}
            strokeDasharray="4 4"
            strokeOpacity={0.4}
            label={{
              value: `7d avg ${rollingAvg}`,
              position: "insideTopRight",
              fill: CHART_COLORS.muted,
              fontSize: 9,
              fontFamily: "monospace",
            }}
          />
        )}

        <Tooltip
          cursor={{ stroke: CHART_COLORS.violet, strokeWidth: 1, strokeOpacity: 0.3 }}
          content={
            <ChartTooltip
              formatter={(v, name) =>
                name === "Score" ? `${v} / 100` : `${v}m`
              }
            />
          }
        />

        {/* Focus background bars */}
        <Bar
          yAxisId="focus"
          dataKey="focus"
          name="Focus"
          fill="url(#focusTrendBarGrad)"
          radius={[2, 2, 0, 0]}
          maxBarSize={20}
          isAnimationActive
          animationDuration={800}
          animationEasing="ease-out"
        />

        {/* Score area fill */}
        <Area
          yAxisId="score"
          type="monotone"
          dataKey="score"
          name="Score"
          stroke="none"
          fill="url(#scoreAreaGrad)"
          dot={false}
          isAnimationActive
          animationDuration={1100}
          animationEasing="ease-out"
        />

        {/* Score line (on top) */}
        <Line
          yAxisId="score"
          type="monotone"
          dataKey="score"
          name="Score"
          stroke={CHART_COLORS.violet}
          strokeWidth={2}
          dot={false}
          activeDot={{
            r:           4,
            fill:        CHART_COLORS.violet,
            stroke:      CHART_COLORS.surface,
            strokeWidth: 2,
          }}
          isAnimationActive
          animationDuration={1100}
          animationEasing="ease-out"
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
