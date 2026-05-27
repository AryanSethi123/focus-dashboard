// ============================================================
// Global TypeScript types for the Focus Dashboard app
// ============================================================

/** A single habit the user wants to track */
export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  /** ISO date strings of completed days */
  completedDates: string[];
  createdAt: string;
}

/** A single daily goal / to-do item */
export interface Goal {
  id: string;
  text: string;
  completed: boolean;
  priority: "high" | "medium" | "low";
  createdAt: string;
}

/** Pomodoro timer configuration */
export interface PomodoroConfig {
  workMinutes: number;
  breakMinutes: number;
  longBreakMinutes: number;
  sessionsBeforeLongBreak: number;
}

/** State persisted for the Pomodoro timer */
export interface PomodoroState {
  totalSessionsToday: number;
  totalFocusMinutesToday: number;
  lastResetDate: string;
}

/** Productivity stats snapshot */
export interface DailyStats {
  date: string;
  focusMinutes: number;
  completedGoals: number;
  totalGoals: number;
  habitsCompleted: number;
  totalHabits: number;
}

/** App-wide settings */
export interface AppSettings {
  theme: "light" | "dark" | "system";
  pomodoroConfig: PomodoroConfig;
}
