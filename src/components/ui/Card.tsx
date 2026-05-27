import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Lift on hover with subtle border brightening */
  interactive?: boolean;
  /** Legacy alias kept for backward compat */
  glow?: boolean;
}

/**
 * Premium card surface.
 * Uses the .card-surface CSS class for the top-highlight pseudo-element,
 * layered on top of Tailwind for everything else.
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive, glow, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "card-surface",
        "transition-all duration-200 ease-out",
        (interactive ?? glow) && [
          "cursor-default",
          "hover:border-white/[0.11]",
          "hover:shadow-[0_4px_24px_rgba(0,0,0,0.45)]",
          "hover:-translate-y-px",
        ],
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
Card.displayName = "Card";

export const CardHeader = ({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex items-center justify-between px-5 pt-5 pb-0", className)}
    {...props}
  >
    {children}
  </div>
);

export const CardTitle = ({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h3
    className={cn(
      "text-[10px] font-semibold uppercase tracking-[0.1em] text-[--text-muted]",
      className
    )}
    {...props}
  >
    {children}
  </h3>
);

export const CardContent = ({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-5", className)} {...props}>
    {children}
  </div>
);
