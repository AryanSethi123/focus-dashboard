"use client";

/**
 * Charts — the full Recharts analytics section.
 *
 * Layout (2-column desktop, 1-column mobile):
 *   ┌─────────────────────────────────────────────────────┐
 *   │  Focus Hours (full width)                           │
 *   ├───────────────────────┬─────────────────────────────┤
 *   │  Habit Completion     │  Productivity Trend         │
 *   ├───────────────────────┴─────────────────────────────┤
 *   │  Weekly Pattern (full width)                        │
 *   └─────────────────────────────────────────────────────┘
 *
 * Seed data is injected once on first mount so charts are
 * never blank out-of-the-box.
 */

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { FocusHoursChart }        from "@/components/charts/FocusHoursChart";
import { HabitRateChart }         from "@/components/charts/HabitRateChart";
import { ProductivityTrendChart } from "@/components/charts/ProductivityTrendChart";
import { WeeklyPatternChart }     from "@/components/charts/WeeklyPatternChart";
import { useLocalStorage }        from "@/hooks/useLocalStorage";
import { ensureSeedData, generateSeedData } from "@/lib/seedData";
import type { Habit, Goal }       from "@/types";
import type { SeedEntry }         from "@/lib/seedData";

// ── Tiny legend pill ────────────────────────────────────────────
function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
      <span className="inline-block h-1.5 w-3 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

// ── Section heading ──────────────────────────────────────────────
function ChartCard({
  title,
  legend,
  span2,
  children,
}: {
  title:    string;
  legend?:  React.ReactNode;
  span2?:   boolean;
  children: React.ReactNode;
}) {
  return (
    <Card interactive className={span2 ? "lg:col-span-2" : ""}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {legend && <div className="flex items-center gap-3">{legend}</div>}
      </CardHeader>
      <CardContent className="pt-3 pb-5">
        {children}
      </CardContent>
    </Card>
  );
}

// ── Main component ───────────────────────────────────────────────
export function Charts() {
  const [habits] = useLocalStorage<Habit[]>("habits", []);
  const [goals]  = useLocalStorage<Goal[]>("daily-goals", []);
  const [focusHistory, setFocusHistory] = useLocalStorage<Record<string, number>>(
    "focus-history",
    {}
  );

  // Stable seed entries (generated once and memoised)
  const [seedEntries, setSeedEntries] = useState<SeedEntry[]>([]);
  // Seed rates keyed by date for HabitRateChart fallback
  const [seedRates, setSeedRates] = useState<Record<string, number>>({});
  // Prevent SSR mismatch — only render charts client-side
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Ensure demo data is seeded and focus-history is hydrated
    const history = ensureSeedData();
    if (Object.keys(focusHistory).length === 0) {
      setFocusHistory(history);
    }

    const entries = generateSeedData();
    setSeedEntries(entries);

    // Build habit-rate seed map from entries
    const rates: Record<string, number> = {};
    entries.forEach(e => { rates[e.date] = e.habitRate; });
    setSeedRates(rates);

    setMounted(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted) {
    // Skeleton placeholder — avoids layout shift
    return (
      <div className="grid gap-3 lg:grid-cols-2">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="card-surface h-[260px] shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 lg:grid-cols-2 stagger-children">

      {/* ── Row 1: Focus Hours (full width) ── */}
      <ChartCard
        title="Daily Focus Hours"
        span2
        legend={
          <>
            <LegendDot color="#7c6df5" label="Focus minutes" />
            <LegendDot color="#7c6df566" label="— avg" />
          </>
        }
      >
        <FocusHoursChart focusHistory={focusHistory} />
      </ChartCard>

      {/* ── Row 2a: Habit Completion ── */}
      <ChartCard
        title="Habit Completion Rate"
        legend={<LegendDot color="#34d399" label="% completed" />}
      >
        <HabitRateChart habits={habits} seedRates={seedRates} />
      </ChartCard>

      {/* ── Row 2b: Productivity Trend ── */}
      <ChartCard
        title="Productivity Score"
        legend={
          <>
            <LegendDot color="#7c6df5" label="Score" />
            <LegendDot color="#60a5fa44" label="Focus" />
          </>
        }
      >
        <ProductivityTrendChart
          habits={habits}
          goals={goals}
          focusHistory={focusHistory}
          seedEntries={seedEntries}
        />
      </ChartCard>

      {/* ── Row 3: Weekly Pattern (full width) ── */}
      <ChartCard
        title="Weekly Pattern"
        span2
        legend={
          <>
            <LegendDot color="#7c6df5" label="Focus" />
            <LegendDot color="#34d399" label="Habits" />
            <LegendDot color="#f59e0b" label="Goals" />
          </>
        }
      >
        <WeeklyPatternChart
          habits={habits}
          goals={goals}
          focusHistory={focusHistory}
          seedEntries={seedEntries}
        />
      </ChartCard>

    </div>
  );
}
