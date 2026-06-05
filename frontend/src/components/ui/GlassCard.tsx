"use client";

import { forwardRef, type ElementType, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";

const glassCardVariants = cva(
  "relative overflow-hidden rounded-2xl transition-all duration-300",
  {
    variants: {
      variant: {
        default: "liquid-glass",
        edgeGlow: "liquid-glass liquid-glass-edge",
        liquid: "liquid-glass before:opacity-50",
        light: "glass-light",
        strong: "glass-strong",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface GlassCardProps
  extends HTMLAttributes<HTMLElement>,
    VariantProps<typeof glassCardVariants> {
  as?: ElementType;
  hover?: boolean;
}

export const GlassCard = forwardRef<HTMLElement, GlassCardProps>(
  (
    {
      className,
      children,
      hover = true,
      as: Component = "div",
      variant,
      ...props
    },
    ref
  ) => {
    return (
      <Component
        ref={ref}
        className={cn(
          glassCardVariants({ variant }),
          hover && "card-hover-glow",
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

GlassCard.displayName = "GlassCard";
export default GlassCard;
