"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { todayISO } from "@/lib/utils";
import type { PomodoroConfig, PomodoroState } from "@/types";

export type TimerPhase = "work" | "break" | "longBreak";

const DEFAULT_CONFIG: PomodoroConfig = {
  workMinutes: 25,
  breakMinutes: 5,
  longBreakMinutes: 15,
  sessionsBeforeLongBreak: 4,
};

const DEFAULT_STATE: PomodoroState = {
  totalSessionsToday: 0,
  totalFocusMinutesToday: 0,
  lastResetDate: todayISO(),
};

export function usePomodoro() {
  const [config] = useLocalStorage<PomodoroConfig>(
    "pomodoro-config",
    DEFAULT_CONFIG
  );
  const [stats, setStats] = useLocalStorage<PomodoroState>(
    "pomodoro-stats",
    DEFAULT_STATE
  );

  // Cumulative focus-minutes history: { "2026-05-27": 75, ... }
  // Written alongside stats so charts can read daily totals.
  const [, setFocusHistory] = useLocalStorage<Record<string, number>>(
    "focus-history",
    {}
  );

  const [phase, setPhase] = useState<TimerPhase>("work");
  const [secondsLeft, setSecondsLeft] = useState(
    config.workMinutes * 60
  );
  const [running, setRunning] = useState(false);
  const [sessionsThisRun, setSessionsThisRun] = useState(0);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset daily stats if it's a new day
  useEffect(() => {
    if (stats.lastResetDate !== todayISO()) {
      setStats({ ...DEFAULT_STATE, lastResetDate: todayISO() });
    }
  }, [stats.lastResetDate, setStats]);

  // Derive total seconds for current phase
  const totalSeconds =
    phase === "work"
      ? config.workMinutes * 60
      : phase === "break"
      ? config.breakMinutes * 60
      : config.longBreakMinutes * 60;

  // Progress 0-1
  const progress = 1 - secondsLeft / totalSeconds;

  const tick = useCallback(() => {
    setSecondsLeft((prev) => {
      if (prev <= 1) {
        // Session complete
        setRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);

        if (phase === "work") {
          const newSessions = sessionsThisRun + 1;
          setSessionsThisRun(newSessions);
          setStats((s) => ({
            ...s,
            totalSessionsToday: s.totalSessionsToday + 1,
            totalFocusMinutesToday:
              s.totalFocusMinutesToday + config.workMinutes,
          }));
          // Persist to cumulative history for charts
          setFocusHistory((h) => ({
            ...h,
            [todayISO()]: (h[todayISO()] ?? 0) + config.workMinutes,
          }));
          const nextPhase =
            newSessions % config.sessionsBeforeLongBreak === 0
              ? "longBreak"
              : "break";
          setPhase(nextPhase);
          return nextPhase === "longBreak"
            ? config.longBreakMinutes * 60
            : config.breakMinutes * 60;
        } else {
          setPhase("work");
          return config.workMinutes * 60;
        }
      }
      return prev - 1;
    });
  }, [phase, sessionsThisRun, config, setStats]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(tick, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running, tick]);

  const toggle = () => setRunning((r) => !r);

  const reset = useCallback(() => {
    setRunning(false);
    setPhase("work");
    setSecondsLeft(config.workMinutes * 60);
  }, [config.workMinutes]);

  const skipPhase = useCallback(() => {
    setRunning(false);
    if (phase === "work") {
      setPhase("break");
      setSecondsLeft(config.breakMinutes * 60);
    } else {
      setPhase("work");
      setSecondsLeft(config.workMinutes * 60);
    }
  }, [phase, config]);

  return {
    phase,
    secondsLeft,
    running,
    progress,
    totalSeconds,
    stats,
    toggle,
    reset,
    skipPhase,
    config,
  };
}
