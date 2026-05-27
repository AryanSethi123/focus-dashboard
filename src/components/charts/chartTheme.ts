/**
 * Shared design tokens for all Recharts components.
 * CSS variables don't work inside SVG fill/stroke, so we keep
 * hex equivalents here — single source of truth.
 */

export const CHART_COLORS = {
  violet:       "#7c6df5",
  violetLight:  "#a78bfa",
  emerald:      "#34d399",
  emeraldLight: "#6ee7b7",
  blue:         "#60a5fa",
  blueLight:    "#93c5fd",
  amber:        "#f59e0b",
  amberLight:   "#fcd34d",

  // Surfaces / axes
  surface:  "#0d0d14",
  elevated: "#111118",
  border:   "rgba(255,255,255,0.055)",
  gridLine: "rgba(255,255,255,0.04)",
  text:     "#8e8ea0",
  muted:    "#4a4a5a",
  cursor:   "rgba(255,255,255,0.04)",
} as const;

/** Recharts XAxis / YAxis shared tick styling */
export const AXIS_STYLE = {
  tick:     { fill: CHART_COLORS.muted, fontSize: 10, fontFamily: "inherit" },
  axisLine: false as const,
  tickLine: false as const,
} as const;

/** Recharts CartesianGrid shared props */
export const GRID_PROPS = {
  strokeDasharray: "3 3",
  stroke: CHART_COLORS.gridLine,
  vertical: false,
} as const;
