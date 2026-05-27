"use client";

/**
 * Root page — the entire dashboard lives here.
 * Sidebar controls which section is active; each section
 * uses a shared entrance animation.  All data persists via
 * localStorage through custom hooks.
 */

import { useState } from "react";
import { Sidebar }     from "@/components/layout/Sidebar";
import { Header }      from "@/components/layout/Header";
import { StatsCards }  from "@/components/dashboard/StatsCards";
import { HabitTracker } from "@/components/dashboard/HabitTracker";
import { PomodoroTimer } from "@/components/dashboard/PomodoroTimer";
import { DailyGoals }  from "@/components/dashboard/DailyGoals";
import { Analytics }   from "@/components/dashboard/Analytics";
import { Charts }      from "@/components/dashboard/Charts";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { calculateStreak, todayISO } from "@/lib/utils";
import type { Habit, Goal, PomodoroState } from "@/types";

export default function DashboardPage() {
  const [activeSection, setActiveSection] = useState("overview");

  const [habits]        = useLocalStorage<Habit[]>("habits", []);
  const [goals]         = useLocalStorage<Goal[]>("daily-goals", []);
  const [pomodoroStats] = useLocalStorage<PomodoroState>("pomodoro-stats", {
    totalSessionsToday: 0,
    totalFocusMinutesToday: 0,
    lastResetDate: todayISO(),
  });

  const today         = todayISO();
  const bestStreak    = habits.reduce((m, h) => Math.max(m, calculateStreak(h.completedDates)), 0);
  const todayGoals    = goals.filter(g => g.createdAt.startsWith(today));
  const todayGoalsDone = todayGoals.filter(g => g.completed).length;

  const statsProps = {
    streak:         bestStreak,
    goalsCompleted: todayGoalsDone,
    totalGoals:     todayGoals.length,
    focusMinutes:   pomodoroStats.totalFocusMinutesToday,
    sessionsToday:  pomodoroStats.totalSessionsToday,
  };

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "var(--bg-base)", color: "var(--text-primary)" }}
    >
      {/* ── Sidebar ── */}
      <Sidebar activeSection={activeSection} onNavigate={setActiveSection} />

      {/* ── Main panel ── */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header activeSection={activeSection} />

        {/* ── Scrollable body ── */}
        <main className="relative flex-1 overflow-y-auto">

          {/* Background ambiance — two blurred blobs */}
          <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
            <div
              className="absolute left-[30%] top-[-15%] h-[500px] w-[500px] rounded-full blur-[120px]"
              style={{ background: "rgba(124,109,245,0.055)" }}
            />
            <div
              className="absolute bottom-[10%] right-[5%] h-[300px] w-[300px] rounded-full blur-[100px]"
              style={{ background: "rgba(52,211,153,0.03)" }}
            />
          </div>

          {/* Content wrapper */}
          <div className="relative z-10 mx-auto w-full max-w-[1100px] px-4 py-7 sm:px-6 lg:px-8">

            {/* ─────────────────── OVERVIEW ─────────────────── */}
            {activeSection === "overview" && (
              <div className="animate-in space-y-5">
                {/* Stats row */}
                <StatsCards {...statsProps} />

                {/* Two-column: Habits + Timer */}
                <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
                  <HabitTracker />
                  <PomodoroTimer />
                </div>

                {/* Goals full-width */}
                <DailyGoals />

                {/* Analytics score + mini charts */}
                <Analytics />

                {/* Recharts section */}
                <Charts />
              </div>
            )}

            {/* ─────────────────── HABITS ─────────────────── */}
            {activeSection === "habits" && (
              <div className="animate-in max-w-2xl">
                <HabitTracker />
              </div>
            )}

            {/* ─────────────────── POMODORO ─────────────────── */}
            {activeSection === "pomodoro" && (
              <div className="animate-in mx-auto max-w-sm">
                <PomodoroTimer />
              </div>
            )}

            {/* ─────────────────── GOALS ─────────────────── */}
            {activeSection === "goals" && (
              <div className="animate-in max-w-2xl">
                <DailyGoals />
              </div>
            )}

            {/* ─────────────────── ANALYTICS ─────────────────── */}
            {activeSection === "analytics" && (
              <div className="animate-in space-y-5">
                <StatsCards {...statsProps} />
                <Analytics />
                <Charts />
              </div>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}
