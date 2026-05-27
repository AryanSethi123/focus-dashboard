"use client";

import { useState } from "react";
import { Plus, Trash2, Flame, Check } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { calculateStreak, genId, lastNDays, todayISO } from "@/lib/utils";
import type { Habit } from "@/types";
import { cn } from "@/lib/utils";

const PRESET_ICONS  = ["💧", "🏃", "📚", "🧘", "✍️", "🎨", "🎯", "💪"];
const PRESET_COLORS = ["violet", "emerald", "blue", "amber", "orange", "pink"];

/* Refined color maps using CSS-variable-compatible values */
const CHECK_ACTIVE: Record<string, string> = {
  violet:  "bg-violet-500/15 border-violet-500/40 shadow-[0_0_10px_rgba(139,92,246,0.2)]",
  emerald: "bg-emerald-500/15 border-emerald-500/40 shadow-[0_0_10px_rgba(52,211,153,0.2)]",
  blue:    "bg-blue-500/15 border-blue-500/40 shadow-[0_0_10px_rgba(96,165,250,0.2)]",
  amber:   "bg-amber-500/15 border-amber-500/40 shadow-[0_0_10px_rgba(251,191,36,0.2)]",
  orange:  "bg-orange-500/15 border-orange-500/40 shadow-[0_0_10px_rgba(249,115,22,0.2)]",
  pink:    "bg-pink-500/15 border-pink-500/40 shadow-[0_0_10px_rgba(236,72,153,0.2)]",
};

const DOT_BG: Record<string, string> = {
  violet:  "bg-violet-500",
  emerald: "bg-emerald-500",
  blue:    "bg-blue-500",
  amber:   "bg-amber-500",
  orange:  "bg-orange-500",
  pink:    "bg-pink-500",
};

const ICON_COLOR: Record<string, string> = {
  violet:  "text-violet-400",
  emerald: "text-emerald-400",
  blue:    "text-blue-400",
  amber:   "text-amber-400",
  orange:  "text-orange-400",
  pink:    "text-pink-400",
};

const DAYS = lastNDays(7);
const DAY_ABBR = ["M", "T", "W", "T", "F", "S", "S"];

export function HabitTracker() {
  const [habits, setHabits] = useLocalStorage<Habit[]>("habits", []);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName]   = useState("");
  const [newIcon, setNewIcon]   = useState("💧");
  const [newColor, setNewColor] = useState("violet");

  const today = todayISO();

  const toggleToday = (id: string) =>
    setHabits((prev) => prev.map((h) => {
      if (h.id !== id) return h;
      const done = h.completedDates.includes(today);
      return { ...h, completedDates: done ? h.completedDates.filter(d => d !== today) : [...h.completedDates, today] };
    }));

  const addHabit = () => {
    if (!newName.trim()) return;
    setHabits(prev => [...prev, { id: genId(), name: newName.trim(), icon: newIcon, color: newColor, completedDates: [], createdAt: new Date().toISOString() }]);
    setNewName(""); setNewIcon("💧"); setNewColor("violet"); setShowAdd(false);
  };

  const removeHabit = (id: string) => setHabits(prev => prev.filter(h => h.id !== id));

  const completedToday = habits.filter(h => h.completedDates.includes(today)).length;
  const pct = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  return (
    <Card interactive>
      <CardHeader>
        <CardTitle>Habit Tracker</CardTitle>
        <div className="flex items-center gap-2">
          {habits.length > 0 && <Badge color="violet">{completedToday}/{habits.length}</Badge>}
          <Button variant="ghost" size="sm" onClick={() => setShowAdd(s => !s)}>
            <Plus className="h-3 w-3" />Add
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Progress header row */}
        {habits.length > 0 && (
          <div className="mb-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[--text-muted]">Today&apos;s progress</span>
              <span className="font-mono text-[11px] text-[--text-secondary]">{pct}%</span>
            </div>
            <Progress value={pct} color="violet" size="sm" />
          </div>
        )}

        {/* Add form */}
        {showAdd && (
          <div
            className="mb-5 rounded-[10px] p-4 space-y-3"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)" }}
          >
            <input
              autoFocus
              type="text"
              placeholder="e.g. Drink 8 glasses of water"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addHabit()}
              className="input-base"
            />
            {/* Icon picker */}
            <div className="flex flex-wrap gap-1.5">
              {PRESET_ICONS.map(ic => (
                <button key={ic} onClick={() => setNewIcon(ic)}
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-[7px] text-base transition-all",
                    newIcon === ic
                      ? "bg-[--accent-subtle] ring-1 ring-[--accent-border] scale-105"
                      : "hover:bg-white/[0.06]"
                  )}>
                  {ic}
                </button>
              ))}
            </div>
            {/* Color picker */}
            <div className="flex gap-2">
              {PRESET_COLORS.map(c => (
                <button key={c} onClick={() => setNewColor(c)}
                  className={cn("h-4 w-4 rounded-full transition-all", DOT_BG[c],
                    newColor === c ? "ring-2 ring-offset-1 ring-white/40 ring-offset-[--bg-elevated] scale-125" : "opacity-60 hover:opacity-100"
                  )}
                />
              ))}
            </div>
            <div className="flex gap-2 pt-1">
              <Button size="sm" onClick={addHabit} disabled={!newName.trim()}>Add habit</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {habits.length === 0 && !showAdd && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "var(--bg-elevated)" }}>🌱</div>
            <div>
              <p className="text-[13px] font-medium text-[--text-secondary]">No habits yet</p>
              <p className="mt-0.5 text-[11px] text-[--text-muted]">Add one to start building streaks</p>
            </div>
          </div>
        )}

        {/* Habit list */}
        <div className="space-y-2">
          {habits.map((habit) => {
            const streak   = calculateStreak(habit.completedDates);
            const doneToday = habit.completedDates.includes(today);

            return (
              <div
                key={habit.id}
                className="group flex items-center gap-3 rounded-[10px] p-3 transition-all duration-150 hover:bg-white/[0.03]"
                style={{ border: "1px solid var(--border-subtle)" }}
              >
                {/* Check button */}
                <button
                  onClick={() => toggleToday(habit.id)}
                  className={cn(
                    "relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[8px] border text-sm transition-all duration-200 active:scale-95",
                    doneToday
                      ? cn(CHECK_ACTIVE[habit.color], "scale-[1.02]")
                      : "border-[--border-default] bg-[--bg-elevated] hover:border-[--border-strong]"
                  )}
                >
                  {doneToday
                    ? <span className={cn("text-base", ICON_COLOR[habit.color])}>{habit.icon}</span>
                    : <span className="text-[--text-disabled] text-xs">○</span>
                  }
                </button>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className={cn("text-[13px] font-medium truncate transition-colors", doneToday ? "text-[--text-primary]" : "text-[--text-secondary]")}>
                    {habit.name}
                  </p>
                  {streak > 0 ? (
                    <p className="flex items-center gap-1 mt-0.5 text-[10px] text-orange-400">
                      <Flame className="h-2.5 w-2.5" />{streak}d streak
                    </p>
                  ) : (
                    <p className="mt-0.5 text-[10px] text-[--text-disabled]">No streak yet</p>
                  )}
                </div>

                {/* 7-day dots (with day labels) */}
                <div className="hidden sm:flex flex-col items-center gap-1">
                  <div className="flex items-center gap-[5px]">
                    {DAYS.map((day, i) => {
                      const done = habit.completedDates.includes(day);
                      return (
                        <div key={day} className="flex flex-col items-center gap-[3px]">
                          <div className={cn(
                            "h-[7px] w-[7px] rounded-[2px] transition-all duration-300",
                            done ? cn(DOT_BG[habit.color], "opacity-90") : "bg-white/[0.07]"
                          )} title={day} />
                          <span className="text-[7px] text-[--text-disabled]">{DAY_ABBR[i]}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Delete */}
                <button
                  onClick={() => removeHabit(habit.id)}
                  className="ml-1 opacity-0 group-hover:opacity-100 text-[--text-disabled] hover:text-red-400 transition-all"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

// Needed for import but not used directly
const _Check = Check;
