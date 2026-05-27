import { cn } from "@/lib/utils";
import { HTMLAttributes } from "react";

type BadgeColor = "violet" | "green" | "yellow" | "red" | "blue" | "zinc";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: BadgeColor;
}

const colorMap: Record<BadgeColor, string> = {
  violet: "bg-violet-500/[0.12] text-violet-300 border-violet-500/[0.2]",
  green:  "bg-emerald-500/[0.12] text-emerald-300 border-emerald-500/[0.2]",
  yellow: "bg-amber-500/[0.12] text-amber-300 border-amber-500/[0.2]",
  red:    "bg-red-500/[0.12] text-red-300 border-red-500/[0.2]",
  blue:   "bg-blue-500/[0.12] text-blue-300 border-blue-500/[0.2]",
  zinc:   "bg-white/[0.05] text-[--text-secondary] border-white/[0.08]",
};

export function Badge({ className, color = "zinc", children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px]",
        "text-[10px] font-medium tracking-wide",
        colorMap[color],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
