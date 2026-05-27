import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number; // 0–100
  className?: string;
  color?: "violet" | "emerald" | "blue" | "amber";
  size?: "xs" | "sm" | "md";
}

/* Gradient fills — more premium than flat fills */
const gradientMap: Record<string, string> = {
  violet:  "from-violet-600 to-violet-400",
  emerald: "from-emerald-600 to-emerald-400",
  blue:    "from-blue-600 to-blue-400",
  amber:   "from-amber-600 to-amber-400",
};

const sizeMap: Record<string, string> = {
  xs: "h-[3px]",
  sm: "h-[5px]",
  md: "h-[6px]",
};

export function Progress({ value, className, color = "violet", size = "sm" }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-full",
        "bg-white/[0.05]",
        sizeMap[size],
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full bg-gradient-to-r",
          "transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]",
          gradientMap[color]
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
