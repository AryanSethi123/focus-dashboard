/**
 * Deterministic demo-data generator.
 * Uses a seeded PRNG (no Math.random) so the charts always look
 * the same on first load — realistic but consistent.
 *
 * Only runs once: sets a "focus-history-seeded" flag in localStorage.
 */

import { lastNDays } from "./utils";

// ── Park-Miller PRNG — stable for any integer seed ──────────────
function prng(seed: number): number {
  const s = Math.sin(seed * 9_301 + 49_297) * 233_280;
  return s - Math.floor(s);
}

// ── Per-day-of-week productivity weights ────────────────────────
// 0 = Sun, 1 = Mon … 6 = Sat
const FOCUS_BASE: Record<number, number> = {
  0: 20,  // Sunday
  1: 75,  // Monday
  2: 85,  // Tuesday
  3: 80,  // Wednesday
  4: 70,  // Thursday
  5: 55,  // Friday
  6: 30,  // Saturday
};
const FOCUS_SPREAD: Record<number, number> = {
  0: 20, 1: 35, 2: 30, 3: 35, 4: 30, 5: 30, 6: 25,
};
// Probability of skipping a day entirely
const SKIP_P: Record<number, number> = {
  0: 0.45, 1: 0.12, 2: 0.10, 3: 0.14, 4: 0.18, 5: 0.25, 6: 0.40,
};

export interface SeedEntry {
  date:            string;  // YYYY-MM-DD
  focusMinutes:    number;
  habitRate:       number;  // 0-100
  goalRate:        number;  // 0-100
  sessions:        number;
}

/**
 * Generate 28 days of plausible data ending *before* today.
 * Today's slot is left empty so real data flows in naturally.
 */
export function generateSeedData(): SeedEntry[] {
  const days = lastNDays(29).slice(0, 28); // exclude today (index 28)
  return days.map((date, i) => {
    const d    = new Date(date + "T00:00:00");
    const dow  = d.getDay();
    const r1   = prng(i * 7 + 1);
    const r2   = prng(i * 7 + 2);
    const r3   = prng(i * 7 + 3);
    const r4   = prng(i * 7 + 4);

    if (r1 < SKIP_P[dow]) {
      return { date, focusMinutes: 0, habitRate: 0, goalRate: 0, sessions: 0 };
    }

    const focusMinutes = Math.round(FOCUS_BASE[dow] + r2 * FOCUS_SPREAD[dow]);
    const sessions     = Math.max(1, Math.floor(focusMinutes / 25));
    const habitRate    = Math.round(55 + r3 * 45);
    const goalRate     = Math.round(50 + r4 * 50);

    return { date, focusMinutes, habitRate, goalRate, sessions };
  });
}

/**
 * Call once on app init.  Writes seed data to localStorage if not
 * already seeded.  Returns the stored focus-history map.
 */
export function ensureSeedData(): Record<string, number> {
  if (typeof window === "undefined") return {};

  const seeded = window.localStorage.getItem("focus-history-seeded");
  if (seeded) {
    const stored = window.localStorage.getItem("focus-history");
    return stored ? (JSON.parse(stored) as Record<string, number>) : {};
  }

  const entries  = generateSeedData();
  const history: Record<string, number> = {};
  entries.forEach(e => { if (e.focusMinutes > 0) history[e.date] = e.focusMinutes; });

  window.localStorage.setItem("focus-history", JSON.stringify(history));
  window.localStorage.setItem("focus-history-seeded", "1");
  return history;
}
