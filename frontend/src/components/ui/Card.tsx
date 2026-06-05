"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

const cardVariants = cva(
  "relative rounded-2xl overflow-hidden transition-all duration-300",
  {
    variants: {
      variant: {
        default:
          "glass",
        premium:
          "liquid-glass liquid-glass-edge before:content-[''] before:absolute before:-inset-[1px] before:rounded-2xl before:bg-gradient-to-br before:from-primary before:via-accent before:to-neon-cyan before:opacity-50 before:-z-10 before:animate-glow",
        interactive:
          "glass cursor-pointer hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/10 card-hover-glow",
        compact:
          "glass p-3",
        horizontal:
          "glass flex flex-row items-stretch",
        feature:
          "liquid-glass min-h-[400px] flex flex-col justify-end",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

interface CardProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  asChild?: boolean;
  hoverable?: boolean;
  glowOnHover?: boolean;
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      className,
      variant,
      asChild = false,
      hoverable = false,
      glowOnHover = false,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "div";

    return (
      <Comp
        ref={ref}
        className={cn(
          cardVariants({ variant, className }),
          hoverable && "cursor-pointer hover:scale-[1.02]",
          glowOnHover && "hover:shadow-xl hover:shadow-primary/20"
        )}
        {...props}
      >
        {children}
      </Comp>
    );
  }
);

Card.displayName = "Card";

export { Card, cardVariants };
export default Card;
