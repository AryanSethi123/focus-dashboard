"use client";

import { Flame, CheckCircle2, Timer, Zap, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label:    string;
  value:    string | number;
  sub:      string;
  icon:     React.ReactNode;
  iconBg:   string;
  trend?:   string;
  trendUp?: boolean;
  index:    number;
}

function StatCard({ label, value, sub, icon, iconBg, trend, trendUp = true, index }: StatCardProps) {
  return (
    <div
      className="card-surface group cursor-default transition-all duration-200 hover:-translate-y-px hover:border-white/[0.11] hover:shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Top row: label + icon */}
      <div className="flex items-start justify-between p-5 pb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[--text-muted]">
          {label}
        </p>
        <div
          className={cn(
            "flex h-7 w-7 items-center justify-center rounded-[7px]",
            "transition-transform duration-300 group-hover:scale-110",
            iconBg
          )}
        >
          {icon}
        </div>
      </div>

      {/* Value */}
      <div className="px-5 pb-4">
        <p className="font-mono text-2xl font-semibold tracking-tight text-[--text-primary]">
          {value}
        </p>

        <div className="mt-1.5 flex items-center gap-2">
          <p className="text-[11px] text-[--text-muted]">{sub}</p>
          {trend && (
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded-full px-1.5 py-[2px] text-[9px] font-semibold",
                trendUp
                  ? "bg-emerald-500/12 text-emerald-400"
                  : "bg-red-500/12 text-red-400"
              )}
            >
              <ArrowUpRight className="h-2.5 w-2.5" />
              {trend}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatsCardsProps {
  streak:         number;
  goalsCompleted: number;
  totalGoals:     number;
  focusMinutes:   number;
  sessionsToday:  number;
}

export function StatsCards({ streak, goalsCompleted, totalGoals, focusMinutes, sessionsToday }: StatsCardsProps) {
  const goalPct = totalGoals > 0 ? Math.round((goalsCompleted / totalGoals) * 100) : 0;

  const cards: Omit<StatCardProps, "index">[] = [
    {
      label:   "Streak",
      value:   streak > 0 ? `${streak}d` : "—",
      sub:     streak > 0 ? "consecutive days" : "Start today",
      icon:    <Flame className="h-3.5 w-3.5 text-orange-400" />,
      iconBg:  "bg-orange-500/[0.13]",
      trend:   streak > 1 ? `${streak} days` : undefined,
    },
    {
      label:   "Goals",
      value:   `${goalsCompleted}/${totalGoals}`,
      sub:     totalGoals > 0 ? `${goalPct}% complete` : "No goals yet",
      icon:    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />,
      iconBg:  "bg-emerald-500/[0.13]",
      trend:   goalPct > 0 ? `${goalPct}%` : undefined,
    },
    {
      label:   "Focus Time",
      value:   focusMinutes > 0 ? `${focusMinutes}m` : "—",
      sub:     "deep work today",
      icon:    <Timer className="h-3.5 w-3.5 text-violet-400" />,
      iconBg:  "bg-violet-500/[0.13]",
      trend:   focusMinutes > 0 ? "active" : undefined,
    },
    {
      label:   "Sessions",
      value:   sessionsToday,
      sub:     "pomodoros done",
      icon:    <Zap className="h-3.5 w-3.5 text-blue-400" />,
      iconBg:  "bg-blue-500/[0.13]",
      trend:   sessionsToday > 0 ? `×${sessionsToday}` : undefined,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 stagger-children">
      {cards.map((c, i) => (
        <StatCard key={c.label} {...c} index={i} />
      ))}
    </div>
  );
}
