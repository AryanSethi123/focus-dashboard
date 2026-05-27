import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantStyles: Record<Variant, string> = {
  primary: [
    "bg-[--accent] hover:bg-[--accent-hover] text-white",
    "shadow-[0_1px_8px_rgba(124,109,245,0.35)]",
    "hover:shadow-[0_2px_14px_rgba(124,109,245,0.45)]",
  ].join(" "),
  secondary: [
    "bg-[--bg-elevated] hover:bg-[--bg-overlay]",
    "text-[--text-primary] border border-[--border-default]",
    "hover:border-[--border-strong]",
  ].join(" "),
  ghost: [
    "bg-transparent hover:bg-white/[0.06]",
    "text-[--text-secondary] hover:text-[--text-primary]",
  ].join(" "),
  danger: [
    "bg-red-500/10 hover:bg-red-500/18 text-red-400",
    "border border-red-500/20 hover:border-red-500/35",
  ].join(" "),
};

const sizeStyles: Record<Size, string> = {
  sm:   "h-7 px-3 text-[11px] rounded-[7px] tracking-wide",
  md:   "h-8 px-3.5 text-[12px] rounded-[8px] tracking-wide",
  lg:   "h-10 px-5 text-sm rounded-[10px]",
  icon: "h-8 w-8 rounded-[8px]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 font-medium",
        "transition-all duration-150 active:scale-[0.97]",
        "disabled:opacity-40 disabled:pointer-events-none",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
);
Button.displayName = "Button";
