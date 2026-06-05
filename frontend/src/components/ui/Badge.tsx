"use client";

import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { X } from "lucide-react";

const badgeVariants = cva(
  "inline-flex items-center font-medium rounded-full transition-all duration-200",
  {
    variants: {
      variant: {
        default: "bg-white/10 text-white/80",
        primary: "bg-primary/20 text-primary-light border border-primary/30",
        accent: "bg-accent/20 text-accent-light border border-accent/30",
        outline: "border border-white/20 text-white/70",
        premium: "bg-gradient-to-r from-neon-violet/20 via-primary/20 to-neon-cyan/20 text-transparent bg-clip-text bg-gradient-to-r from-primary-light to-neon-cyan border border-primary/30 shadow-sm shadow-primary/20",
        success: "bg-success/20 text-success border border-success/30",
        warning: "bg-warning/20 text-warning border border-warning/30",
        error: "bg-error/20 text-error border border-error/30",
        neon: "bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/30 shadow-[0_0_10px_rgba(0,240,255,0.1)]",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px] gap-1",
        md: "px-3 py-1 text-xs gap-1.5",
        lg: "px-4 py-1.5 text-sm gap-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  icon?: React.ReactNode;
  dot?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

export function Badge({
  children,
  variant,
  size,
  className,
  icon,
  dot = false,
  removable = false,
  onRemove,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full",
            variant === "default" && "bg-white/40",
            variant === "primary" && "bg-primary-light",
            variant === "accent" && "bg-accent-light",
            variant === "success" && "bg-success",
            variant === "warning" && "bg-warning",
            variant === "error" && "bg-error",
            variant === "neon" && "bg-neon-cyan",
            variant === "premium" && "bg-primary-light",
            !variant && "bg-white/40"
          )}
        />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
      {removable && (
        <button
          onClick={onRemove}
          className="ml-0.5 rounded-full p-0.5 transition-colors hover:bg-white/10"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </span>
  );
}

export { badgeVariants };
export default Badge;
