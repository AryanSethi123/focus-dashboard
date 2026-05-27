"use client";

import { Play, Pause, RotateCcw, SkipForward } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { usePomodoro } from "@/hooks/usePomodoro";
import { formatTime } from "@/lib/utils";
import { cn } from "@/lib/utils";

/* ─────────────────────────────────────────────────────────
   Phase configuration — colors, labels, gradients
──────────────────────────────────────────────────────────── */
const PHASE_CONFIG = {
  work: {
    label:       "Focus",
    badge:       "violet" as const,
    textColor:   "text-violet-300",
    trackColor:  "rgba(124,109,245,0.1)",
    strokeStart: "#7c6df5",
    strokeEnd:   "#a78bfa",
    btnClass:    "",
    glowColor:   "rgba(124,109,245,0.3)",
  },
  break: {
    label:       "Break",
    badge:       "green" as const,
    textColor:   "text-emerald-300",
    trackColor:  "rgba(52,211,153,0.1)",
    strokeStart: "#34d399",
    strokeEnd:   "#6ee7b7",
    btnClass:    "bg-emerald-600 hover:bg-emerald-500 shadow-[0_1px_8px_rgba(52,211,153,0.35)]",
    glowColor:   "rgba(52,211,153,0.25)",
  },
  longBreak: {
    label:       "Long Break",
    badge:       "blue" as const,
    textColor:   "text-blue-300",
    trackColor:  "rgba(96,165,250,0.1)",
    strokeStart: "#60a5fa",
    strokeEnd:   "#93c5fd",
    btnClass:    "bg-blue-600 hover:bg-blue-500 shadow-[0_1px_8px_rgba(96,165,250,0.35)]",
    glowColor:   "rgba(96,165,250,0.25)",
  },
};

/* ─────────────────────────────────────────────────────────
   SVG ring with gradient stroke
──────────────────────────────────────────────────────────── */
function RingProgress({ progress, phase }: { progress: number; phase: keyof typeof PHASE_CONFIG }) {
  const SIZE   = 192;
  const R      = 84;
  const C      = 2 * Math.PI * R;
  const offset = C - progress * C;
  const cfg    = PHASE_CONFIG[phase];
  const gradId = `ring-grad-${phase}`;

  return (
    <svg
      className="absolute inset-0 -rotate-90"
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={SIZE}
      height={SIZE}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%"   stopColor={cfg.strokeStart} />
          <stop offset="100%" stopColor={cfg.strokeEnd} />
        </linearGradient>
      </defs>
      {/* Background track */}
      <circle cx={SIZE/2} cy={SIZE/2} r={R}
        fill="none"
        stroke={cfg.trackColor}
        strokeWidth="6"
      />
      {/* Progress arc */}
      <circle cx={SIZE/2} cy={SIZE/2} r={R}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={C}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        style={{ filter: `drop-shadow(0 0 8px ${cfg.strokeStart}88)` }}
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────
   Phase dots — shows which phase out of 4 you're on
──────────────────────────────────────────────────────────── */
function PhaseDots({ sessions }: { sessions: number }) {
  const cycle = sessions % 4;
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className={cn(
          "h-1.5 w-1.5 rounded-full transition-all duration-300",
          i < cycle
            ? "bg-violet-400"
            : i === cycle
            ? "bg-violet-500 scale-125"
            : "bg-white/[0.08]"
        )} />
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────
   Main component
──────────────────────────────────────────────────────────── */
export function PomodoroTimer() {
  const { phase, secondsLeft, running, progress, stats, toggle, reset, skipPhase, config } = usePomodoro();
  const cfg = PHASE_CONFIG[phase];

  return (
    <Card interactive>
      <CardHeader>
        <CardTitle>Focus Timer</CardTitle>
        <Badge color={cfg.badge}>{cfg.label}</Badge>
      </CardHeader>

      <CardContent className="pt-5">
        {/* ── Ring + time display ── */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative flex h-48 w-48 items-center justify-center">
            {/* Ambient glow */}
            <div
              className="absolute inset-4 rounded-full blur-2xl opacity-20 transition-colors duration-700"
              style={{ background: cfg.glowColor }}
            />
            <RingProgress progress={progress} phase={phase} />

            {/* Center content */}
            <div className="relative z-10 flex flex-col items-center gap-1">
              <p className={cn("font-mono text-[44px] font-semibold tabular-nums leading-none tracking-tight", cfg.textColor)}>
                {formatTime(secondsLeft)}
              </p>
              <PhaseDots sessions={stats.totalSessionsToday} />
            </div>
          </div>

          {/* ── Controls ── */}
          <div className="flex items-center gap-2 mt-1">
            <Button variant="ghost" size="icon" onClick={reset} title="Reset">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>

            <Button
              variant="primary"
              size="lg"
              onClick={toggle}
              className={cn("w-28 text-sm", cfg.btnClass)}
            >
              {running
                ? <><Pause className="h-3.5 w-3.5" />Pause</>
                : <><Play  className="h-3.5 w-3.5" />{secondsLeft === config.workMinutes * 60 ? "Start" : "Resume"}</>
              }
            </Button>

            <Button variant="ghost" size="icon" onClick={skipPhase} title="Skip">
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* ── Stats row ── */}
        <div
          className="mt-6 grid grid-cols-3 gap-3 rounded-[10px] p-4"
          style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}
        >
          {[
            { label: "Sessions",  value: stats.totalSessionsToday,     color: "text-violet-400" },
            { label: "Focus min", value: stats.totalFocusMinutesToday,  color: "text-emerald-400" },
            { label: "Work min",  value: config.workMinutes,            color: "text-blue-400" },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex flex-col items-center gap-0.5">
              <p className={cn("font-mono text-xl font-semibold tabular-nums", color)}>{value}</p>
              <p className="text-[10px] text-[--text-muted]">{label}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
