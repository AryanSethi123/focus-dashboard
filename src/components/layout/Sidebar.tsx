"use client";

import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Target, Timer, BarChart3,
  CheckSquare, Menu, X, Zap, Sparkles,
} from "lucide-react";
import { useState } from "react";

const NAV_ITEMS = [
  { id: "overview",  label: "Overview",    icon: LayoutDashboard },
  { id: "habits",    label: "Habits",       icon: CheckSquare },
  { id: "pomodoro",  label: "Focus Timer",  icon: Timer },
  { id: "goals",     label: "Daily Goals",  icon: Target },
  { id: "analytics", label: "Analytics",   icon: BarChart3 },
];

interface SidebarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const NavContent = () => (
    <div className="flex h-full flex-col">

      {/* ── Brand ── */}
      <div className="px-4 pt-6 pb-7">
        <div className="flex items-center gap-3">
          {/* Logo mark */}
          <div className="relative flex h-8 w-8 items-center justify-center rounded-[9px] bg-gradient-to-br from-violet-500 to-indigo-600 shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_4px_12px_rgba(124,109,245,0.4)]">
            <Zap className="h-[15px] w-[15px] text-white" strokeWidth={2.5} />
          </div>
          <div className="leading-none">
            <p className="text-[13px] font-semibold tracking-tight text-[--text-primary]">
              FocusFlow
            </p>
            <p className="mt-0.5 text-[10px] text-[--text-muted] tracking-wide">
              Productivity Suite
            </p>
          </div>
        </div>
      </div>

      {/* ── Section label ── */}
      <p className="px-4 mb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[--text-disabled]">
        Navigation
      </p>

      {/* ── Nav items ── */}
      <nav className="flex flex-col gap-0.5 px-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              onClick={() => { onNavigate(id); setMobileOpen(false); }}
              className={cn(
                "group relative flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2.5",
                "text-[12.5px] font-medium transition-all duration-150",
                isActive
                  ? "bg-[--accent-subtle] text-[--text-primary]"
                  : "text-[--text-secondary] hover:bg-white/[0.04] hover:text-[--text-primary]"
              )}
            >
              {/* Active left accent */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-r-full bg-[--accent]" />
              )}
              <Icon
                className={cn(
                  "h-[15px] w-[15px] flex-shrink-0 transition-colors",
                  isActive ? "text-[--accent-hover]" : "text-[--text-muted] group-hover:text-[--text-secondary]"
                )}
                strokeWidth={isActive ? 2.2 : 1.8}
              />
              {label}
            </button>
          );
        })}
      </nav>

      {/* ── Divider ── */}
      <div className="mx-4 mt-6 border-t border-[--border-subtle]" />

      {/* ── Streak callout ── */}
      <div className="mx-3 mt-5 rounded-[10px] border border-[--accent-border] bg-[--accent-subtle] p-3.5">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles className="h-3 w-3 text-violet-400" />
          <p className="text-[11px] font-semibold text-violet-300">Keep the streak!</p>
        </div>
        <p className="text-[10px] leading-relaxed text-[--text-muted]">
          Complete your habits to maintain momentum.
        </p>
      </div>

      {/* ── User profile (bottom) ── */}
      <div className="mt-auto px-3 pb-4 pt-4">
        <div className="flex items-center gap-2.5 rounded-[9px] p-2.5 hover:bg-white/[0.04] transition-colors cursor-pointer">
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 text-[11px] font-bold text-white shadow-[0_0_0_1.5px_rgba(124,109,245,0.4)]">
            A
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-medium text-[--text-primary]">Aryan Sethi</p>
            <p className="text-[10px] text-[--text-muted]">Pro Plan</p>
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.6)]" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Desktop sidebar ── */}
      <aside
        className="hidden lg:flex h-screen w-[220px] flex-shrink-0 flex-col"
        style={{
          background: "var(--bg-surface)",
          borderRight: "1px solid var(--border-subtle)",
        }}
      >
        <NavContent />
      </aside>

      {/* ── Mobile hamburger ── */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 flex h-8 w-8 items-center justify-center rounded-[8px] lg:hidden"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)", color: "var(--text-secondary)" }}
      >
        <Menu className="h-3.5 w-3.5" />
      </button>

      {/* ── Mobile drawer ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setMobileOpen(false)} />
          <aside
            className="absolute left-0 top-0 h-full w-[220px]"
            style={{ background: "var(--bg-surface)", borderRight: "1px solid var(--border-subtle)" }}
          >
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg"
              style={{ color: "var(--text-secondary)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <NavContent />
          </aside>
        </div>
      )}
    </>
  );
}
