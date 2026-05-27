"use client";

/**
 * WeeklyPatternChart — stacked bar showing average productivity
 * grouped by day-of-week (Mon–Sun) over the last 28 days.
 *
 * This answers: "Which day of the week am I most productive?"
 * Each bar is split into three stacked segments:
 *   • Focus score (violet)
 *   • Habit score (emerald)
 *   • Goal score  (amber)
 */

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_COLORS, AXIS_STYLE, GRID_PROPS } from "./chartTheme";
import { lastNDays } from "@/lib/utils";
import type { Habit, Goal } from "@/types";
import type { SeedEntry } from "@/lib/seedData";

const DOW_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface DowBucket {
  day:        string;   // "Mon"
  focus:      number;   // avg score 0-100
  habits:     number;
  goals:      number;
  count:      number;   // sample size
}

interface WeeklyPatternChartProps {
  habits:       Habit[];
  goals:        Goal[];
  focusHistory: Record<string, number>;
  seedEntries:  SeedEntry[];
}

function clamp(v: number) { return Math.max(0, Math.min(100, v)); }

interface LegendEntry { value: string; color?: string; }

/* Custom legend to match the dark design system */
function CustomLegend({ payload }: { payload?: LegendEntry[] }) {
  return (
    <div style={{ display: "flex", gap: "16px", justifyContent: "center", marginTop: "6px" }}>
      {(payload ?? []).map(p => (
        <span key={p.value} style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "10px", color: CHART_COLORS.text }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "2px", background: p.color ?? "#fff", display: "inline-block" }} />
          {p.value}
        </span>
      ))}
    </div>
  );
}

export function WeeklyPatternChart({
  habits,
  goals,
  focusHistory,
  seedEntries,
}: WeeklyPatternChartProps) {
  const days    = lastNDays(28);
  const seedMap: Record<string, SeedEntry> = {};
  seedEntries.forEach(e => { seedMap[e.date] = e; });

  // Accumulate per day-of-week
  const buckets: Record<number, { focus: number[]; habits: number[]; goals: number[] }> = {};
  for (let i = 0; i < 7; i++) buckets[i] = { focus: [], habits: [], goals: [] };

  days.forEach(date => {
    const dow  = new Date(date + "T00:00:00").getDay();

    // focus score
    let focusMin = focusHistory[date] ?? 0;
    if (focusMin === 0 && seedMap[date]) focusMin = seedMap[date].focusMinutes;
    const focusScore = clamp((focusMin / 90) * 100);

    // habit rate
    let habitRate = 0;
    if (habits.length > 0) {
      const done = habits.filter(h => h.completedDates.includes(date)).length;
      habitRate = (done / habits.length) * 100;
    } else if (seedMap[date]) {
      habitRate = seedMap[date].habitRate;
    }

    // goal rate
    const dayGoals = goals.filter(g => g.createdAt.startsWith(date));
    let goalRate = 0;
    if (dayGoals.length > 0) {
      goalRate = (dayGoals.filter(g => g.completed).length / dayGoals.length) * 100;
    } else if (seedMap[date]) {
      goalRate = seedMap[date].goalRate;
    }

    buckets[dow].focus.push(focusScore);
    buckets[dow].habits.push(habitRate);
    buckets[dow].goals.push(goalRate);
  });

  // Average each bucket; only include Mon–Sun (not 7-bar from Sun)
  const avg = (arr: number[]) =>
    arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : 0;

  // Re-order Mon (1) → Sun (0) so Mon is first
  const orderedDow = [1, 2, 3, 4, 5, 6, 0];
  const data = orderedDow.map(dow => ({
    day:    DOW_LABELS[dow],
    Focus:  avg(buckets[dow].focus),
    Habits: avg(buckets[dow].habits),
    Goals:  avg(buckets[dow].goals),
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barCategoryGap="28%" margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="wkFocusGrad"  x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.violet}  stopOpacity={0.9} />
            <stop offset="100%" stopColor={CHART_COLORS.violet}  stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id="wkHabitGrad"  x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.emerald} stopOpacity={0.9} />
            <stop offset="100%" stopColor={CHART_COLORS.emerald} stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id="wkGoalGrad"   x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={CHART_COLORS.amber}   stopOpacity={0.9} />
            <stop offset="100%" stopColor={CHART_COLORS.amber}   stopOpacity={0.5} />
          </linearGradient>
        </defs>

        <CartesianGrid {...GRID_PROPS} />
        <XAxis dataKey="day" {...AXIS_STYLE} />
        <YAxis
          {...AXIS_STYLE}
          domain={[0, 100]}
          tickFormatter={v => `${v}`}
          width={24}
          ticks={[0, 50, 100]}
        />
        <Tooltip
          cursor={{ fill: CHART_COLORS.cursor, radius: 4 }}
          content={<ChartTooltip unit="%" />}
        />
        <Legend content={<CustomLegend />} />

        <Bar dataKey="Focus"  stackId="a" fill="url(#wkFocusGrad)"  radius={[0, 0, 0, 0]} maxBarSize={28} isAnimationActive animationDuration={800} animationEasing="ease-out" />
        <Bar dataKey="Habits" stackId="a" fill="url(#wkHabitGrad)"  radius={[0, 0, 0, 0]} maxBarSize={28} isAnimationActive animationDuration={900} animationEasing="ease-out" />
        <Bar dataKey="Goals"  stackId="a" fill="url(#wkGoalGrad)"   radius={[3, 3, 0, 0]} maxBarSize={28} isAnimationActive animationDuration={1000} animationEasing="ease-out" />
      </BarChart>
    </ResponsiveContainer>
  );
}
