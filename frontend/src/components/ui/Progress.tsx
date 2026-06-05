"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cva, type VariantProps } from "class-variance-authority";

const progressVariants = cva("relative overflow-hidden rounded-full bg-white/10", {
  variants: {
    size: {
      sm: "h-1.5",
      md: "h-2.5",
      lg: "h-4",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

interface ProgressProps
  extends ProgressPrimitive.ProgressProps,
    VariantProps<typeof progressVariants> {
  showLabel?: boolean;
  labelFormat?: (value: number) => string;
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value = 0,
      size,
      showLabel = false,
      labelFormat = (v: number) => `${Math.round(v)}%`,
      ...props
    },
    ref
  ) => {
    return (
      <div className="w-full">
        <ProgressPrimitive.Root
          ref={ref}
          className={cn(progressVariants({ size }), className)}
          value={value}
          {...props}
        >
          <ProgressPrimitive.Indicator
            className="h-full w-full flex-1 rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
            style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
          />
        </ProgressPrimitive.Root>
        {showLabel && (
          <div className="mt-1 text-right text-xs font-medium text-white/50">
            {labelFormat(value || 0)}
          </div>
        )}
      </div>
    );
  }
);

Progress.displayName = "Progress";
export default Progress;
