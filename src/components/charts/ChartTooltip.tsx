"use client";

// Recharts injects these props dynamically — typed loosely to avoid
// fighting their generic TooltipProps<V,N> signature.
interface TooltipEntry {
  name:   string;
  value:  number;
  color:  string;
  unit?:  string;
}

interface ChartTooltipProps {
  active?:    boolean;
  payload?:   TooltipEntry[];
  label?:     string;
  unit?:      string;
  formatter?: (v: number, name: string) => string;
}

/**
 * A styled dark-mode tooltip that matches the dashboard design system.
 * Pass as `content={<ChartTooltip />}` on any Recharts <Tooltip />.
 */
export function ChartTooltip({ active, payload, label, unit, formatter }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        background:   "var(--bg-overlay, #16161f)",
        border:       "1px solid var(--border-default, rgba(255,255,255,0.09))",
        borderRadius: "10px",
        padding:      "8px 12px",
        boxShadow:    "0 8px 32px rgba(0,0,0,0.55), 0 1px 0 rgba(255,255,255,0.04) inset",
        minWidth:     "110px",
      }}
    >
      {/* Label row */}
      {label && (
        <p style={{ color: "var(--text-muted, #4a4a5a)", fontSize: "10px", marginBottom: "6px", fontWeight: 500 }}>
          {label}
        </p>
      )}

      {/* Value rows */}
      {payload.map((entry) => {
        const display = formatter
          ? formatter(entry.value, entry.name)
          : `${entry.value}${entry.unit ?? unit ?? ""}`;

        return (
          <div key={entry.name} style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "2px" }}>
            <span style={{
              display:      "inline-block",
              width:        "6px",
              height:       "6px",
              borderRadius: "50%",
              background:   entry.color,
              flexShrink:   0,
            }} />
            <span style={{ color: "var(--text-secondary, #8e8ea0)", fontSize: "10px" }}>
              {entry.name}
            </span>
            <span style={{
              marginLeft:  "auto",
              color:       entry.color,
              fontSize:    "12px",
              fontFamily:  "var(--font-mono, monospace)",
              fontWeight:  600,
              paddingLeft: "8px",
            }}>
              {display}
            </span>
          </div>
        );
      })}
    </div>
  );
}
