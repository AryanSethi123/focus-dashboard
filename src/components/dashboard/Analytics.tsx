"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { lastNDays, todayISO } from "@/lib/utils";
import type { Habit, Goal, PomodoroState } from "@/types";
import { cn } from "@/lib/utils";

const WEEK = lastNDays(7);

/* Readable day labels aligned to the 7-day window */
function getDayLabels(): string[] {
  return WEEK.map(dateStr => {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short" }).slice(0, 2);
  });
}

/* ─────────────────────────────────────────────────────────
   Premium bar chart — rounded tops, gradient fill, value on hover
──────────────────────────────────────────────────────────── */
function BarChart({
  values,
  color = "violet",
  label,
}: {
  values: number[];
  color?: "violet" | "emerald";
  label: string;
}) {
  const peak   = Math.max(...values, 1);
  const labels = getDayLabels();

  const gradStart = color === "violet" ? "#7c6df5" : "#34d399";
  const gradEnd   = color === "violet" ? "#a78bfa" : "#6ee7b7";
  const barBg     = color === "violet"
    ? "rgba(124,109,245,0.08)"
    : "rgba(52,211,153,0.08)";

  return (
    <div>
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-[--text-muted]">
        {label}
      </p>
      <div className="flex items-end gap-[5px] h-16">
        {values.map((v, i) => {
          const heightPct = v > 0 ? Math.max((v / peak) * 100, 8) : 0;
          const isToday   = i === values.length - 1;

          return (
            <div key={i} className="flex flex-1 flex-col items-center gap-1 group/bar cursor-default">
              {/* Value tooltip on hover */}
              <div className="relative flex-1 w-full flex flex-col justify-end">
                <div
                  className="absolute -top-5 left-1/2 -translate-x-1/2 rounded px-1 py-px text-[8px] font-mono opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap"
                  style={{ background: "var(--bg-overlay)", color: "var(--text-secondary)", border: "1px solid var(--border-subtle)" }}
                >
                  {v}%
                </div>
                {/* Bar */}
                <div
                  className="w-full rounded-t-[3px] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    height: `${heightPct}%`,
                    background: isToday
                      ? `linear-gradient(180deg, ${gradStart}, ${gradEnd})`
                      : v > 0 ? barBg : "rgba(255,255,255,0.04)",
                    boxShadow: isToday && v > 0
                      ? `0 -2px 8px ${gradStart}55`
                      : undefined,
                  }}
                />
              </div>
              {/* Day label */}
              <span className={cn(
                "text-[9px] font-medium",
                isToday ? "text-[--text-secondary]" : "text-[--text-disabled]"
              )}>
                {labels[i]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Circular donut indicator (SVG)
──────────────────────────────────────────────────────────── */
function DonutRing({ value, color }: { value: number; color: "violet" | "emerald" | "blue" }) {
  const R = 18;
  const C = 2 * Math.PI * R;
  const offset = C - (value / 100) * C;
  const stroke = color === "violet" ? "#7c6df5" : color === "emerald" ? "#34d399" : "#60a5fa";

  return (
    <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
      <circle cx="22" cy="22" r={R} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="4" />
      <circle cx="22" cy="22" r={R} fill="none" stroke={stroke} strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={offset}
        className="transition-all duration-700"
        style={{ filter: `drop-shadow(0 0 4px ${stroke}88)` }}
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────
   Main Analytics component
──────────────────────────────────────────────────────────── */
export function Analytics() {
  const [habits]       = useLocalStorage<Habit[]>("habits", []);
  const [goals]        = useLocalStorage<Goal[]>("daily-goals", []);
  const [pomodoroStats] = useLocalStorage<PomodoroState>("pomodoro-stats", {
    totalSessionsToday: 0,
    totalFocusMinutesToday: 0,
    lastResetDate: todayISO(),
  });

  const today = todayISO();

  const habitData = WEEK.map(day => {
    if (!habits.length) return 0;
    const done = habits.filter(h => h.completedDates.includes(day)).length;
    return Math.round((done / habits.length) * 100);
  });

  const goalData = WEEK.map(day => {
    const dayGoals = goals.filter(g => g.createdAt.startsWith(day));
    if (!dayGoals.length) return 0;
    return Math.round((dayGoals.filter(g => g.completed).length / dayGoals.length) * 100);
  });

  const todayHabitsDone = habits.filter(h => h.completedDates.includes(today)).length;
  const todayGoals      = goals.filter(g => g.createdAt.startsWith(today));
  const todayGoalsDone  = todayGoals.filter(g => g.completed).length;

  const metrics = [
    {
      label:   "Habits",
      value:   habits.length    ? Math.round((todayHabitsDone / habits.length) * 100) : 0,
      sub:     `${todayHabitsDone} / ${habits.length}`,
      color:   "violet" as const,
      prog:    "violet" as const,
    },
    {
      label:   "Goals",
      value:   todayGoals.length ? Math.round((todayGoalsDone / todayGoals.length) * 100) : 0,
      sub:     `${todayGoalsDone} / ${todayGoals.length}`,
      color:   "emerald" as const,
      prog:    "emerald" as const,
    },
    {
      label:   "Sessions",
      value:   Math.min(100, Math.round((pomodoroStats.totalSessionsToday / 8) * 100)),
      sub:     `${pomodoroStats.totalSessionsToday} / 8`,
      color:   "blue" as const,
      prog:    "blue" as const,
    },
  ];

  return (
    <div className="grid gap-3 lg:grid-cols-3">
      {/* Today's score — occupies 1 column */}
      <Card interactive>
        <CardHeader>
          <CardTitle>Today&apos;s Score</CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-5">
            {metrics.map(({ label, value, sub, color, prog }) => (
              <div key={label} className="flex items-center gap-3">
                {/* Donut */}
                <div className="relative flex-shrink-0">
                  <DonutRing value={value} color={color} />
                  <span className="absolute inset-0 flex items-center justify-center font-mono text-[9px] font-semibold text-[--text-secondary]">
                    {value}
                  </span>
                </div>
                {/* Bar + labels */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[12px] font-medium text-[--text-secondary]">{label}</span>
                    <span className="font-mono text-[10px] text-[--text-muted]">{sub}</span>
                  </div>
                  <Progress value={value} color={prog} size="xs" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bar charts — span 2 columns */}
      <Card interactive className="lg:col-span-2">
        <CardHeader>
          <CardTitle>7-Day Activity</CardTitle>
          {/* Legend */}
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-[10px] text-[--text-muted]">
              <span className="h-1.5 w-3 rounded-full bg-violet-500" />Habits
            </span>
            <span className="flex items-center gap-1.5 text-[10px] text-[--text-muted]">
              <span className="h-1.5 w-3 rounded-full bg-emerald-500" />Goals
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid gap-6 sm:grid-cols-2">
            <BarChart values={habitData} color="violet" label="Habit completion %" />
            <BarChart values={goalData}  color="emerald" label="Goal completion %" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
