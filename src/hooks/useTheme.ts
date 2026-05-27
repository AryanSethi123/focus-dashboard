"use client";

import { useEffect, useState, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";

export type Theme = "light" | "dark" | "system";

/** Read the OS preference without triggering SSR errors */
function prefersDark(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Resolve a Theme value → "light" | "dark" */
function resolve(theme: Theme): "light" | "dark" {
  if (theme === "system") return prefersDark() ? "dark" : "light";
  return theme;
}

/** Apply the resolved theme to <html> — safe to call any time */
function applyTheme(resolved: "light" | "dark") {
  const root = document.documentElement;
  if (resolved === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

export function useTheme() {
  const [theme, setTheme] = useLocalStorage<Theme>("theme", "dark");

  // Initialise from what's already on <html> (set by layout.tsx default)
  // so there is zero flash — we read the DOM, not re-compute.
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">(() => {
    if (typeof window === "undefined") return "dark";
    return document.documentElement.classList.contains("dark") ? "dark" : "light";
  });

  // Apply whenever stored theme changes
  useEffect(() => {
    const resolved = resolve(theme);
    applyTheme(resolved);
    setResolvedTheme(resolved);
  }, [theme]);

  // Also re-apply when OS preference changes (relevant for "system" theme)
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      const resolved = resolve("system");
      applyTheme(resolved);
      setResolvedTheme(resolved);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const toggle = useCallback(() => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  }, [setTheme]);

  return { theme, resolvedTheme, setTheme, toggle };
}
