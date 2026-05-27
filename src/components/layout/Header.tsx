"use client";

import { Moon, Sun, Bell, Search } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";
import { Button } from "@/components/ui/Button";

const SECTION_META: Record<string, { emoji: string; subtitle: string }> = {
  overview:  { emoji: "",     subtitle: "Here's your day at a glance" },
  habits:    { emoji: "",     subtitle: "Build consistency, one day at a time" },
  pomodoro:  { emoji: "",     subtitle: "Deep work sessions · Pomodoro method" },
  goals:     { emoji: "",     subtitle: "Plan your day, crush your targets" },
  analytics: { emoji: "",     subtitle: "Insights into your productivity" },
};

interface HeaderProps {
  activeSection: string;
}

export function Header({ activeSection }: HeaderProps) {
  const { resolvedTheme, toggle } = useTheme();
  const meta = SECTION_META[activeSection] ?? SECTION_META.overview;

  // Dynamic greeting
  const hour = new Date().getHours();
  const greeting =
    hour < 5  ? "Good night" :
    hour < 12 ? "Good morning" :
    hour < 17 ? "Good afternoon" :
                "Good evening";

  const pageTitle =
    activeSection === "overview"   ? `${greeting}, Aryan` :
    activeSection === "habits"     ? "Habit Tracker" :
    activeSection === "pomodoro"   ? "Focus Timer" :
    activeSection === "goals"      ? "Daily Goals" :
    "Analytics";

  // Date string e.g. "Tuesday, May 27"
  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between px-6 py-3.5 glass"
      style={{ borderBottom: "1px solid var(--border-subtle)" }}
    >
      {/* ── Left: breadcrumb / title ── */}
      <div className="pl-10 lg:pl-0">
        <div className="flex items-center gap-2">
          <h1 className="text-[15px] font-semibold tracking-tight text-[--text-primary]">
            {pageTitle}
          </h1>
        </div>
        <p className="text-[11px] text-[--text-muted] mt-0.5">
          {activeSection === "overview" ? dateStr : meta.subtitle}
        </p>
      </div>

      {/* ── Right: actions ── */}
      <div className="flex items-center gap-1">
        {/* Search (decorative) */}
        <Button variant="ghost" size="icon" title="Search">
          <Search className="h-[13px] w-[13px]" />
        </Button>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative" title="Notifications">
          <Bell className="h-[13px] w-[13px]" />
          {/* Unread dot */}
          <span
            className="absolute right-[7px] top-[7px] h-[5px] w-[5px] rounded-full bg-[--accent]"
            style={{ boxShadow: "0 0 0 1.5px var(--bg-surface)" }}
          />
        </Button>

        {/* Theme toggle */}
        <Button variant="ghost" size="icon" onClick={toggle} title="Toggle theme">
          {resolvedTheme === "dark"
            ? <Sun  className="h-[13px] w-[13px]" />
            : <Moon className="h-[13px] w-[13px]" />
          }
        </Button>

        {/* Divider */}
        <div className="mx-1.5 h-4 w-px bg-[--border-default]" />

        {/* Avatar */}
        <button className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 text-[10px] font-bold text-white shadow-[0_0_0_2px_var(--bg-surface),0_0_0_3px_var(--accent-border)] transition-transform hover:scale-105">
          A
        </button>
      </div>
    </header>
  );
}
