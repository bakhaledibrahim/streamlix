"use client";

import { forwardRef, useState } from "react";
import { cn } from "@/lib/utils";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "./Tooltip";

interface SliderProps extends SliderPrimitive.SliderProps {
  showTooltip?: boolean;
  formatTooltip?: (value: number) => string;
}

export const Slider = forwardRef<HTMLSpanElement, SliderProps>(
  (
    {
      className,
      value,
      onValueChange,
      defaultValue,
      showTooltip = false,
      formatTooltip = (v: number) => `${v}`,
      orientation = "horizontal",
      ...props
    },
    ref
  ) => {
    const [localValue, setLocalValue] = useState(defaultValue || [0]);
    const currentValue = value || localValue;
    const handleValueChange = (v: number[]) => {
      setLocalValue(v);
      onValueChange?.(v);
    };

    const slider = (
      <SliderPrimitive.Root
        ref={ref}
        className={cn(
          "relative flex touch-none select-none items-center",
          orientation === "horizontal"
            ? "w-full h-6"
            : "h-full w-6 flex-col",
          className
        )}
        value={currentValue}
        onValueChange={handleValueChange}
        orientation={orientation}
        {...props}
      >
        <SliderPrimitive.Track
          className={cn(
            "relative grow rounded-full bg-white/10",
            orientation === "horizontal" ? "h-1.5 w-full" : "w-1.5 h-full"
          )}
        >
          <SliderPrimitive.Range
            className={cn(
              "absolute rounded-full bg-gradient-to-r from-primary to-accent",
              orientation === "horizontal" ? "h-full" : "w-full"
            )}
          />
        </SliderPrimitive.Track>
        {currentValue.map((_, i) => (
          <SliderPrimitive.Thumb
            key={i}
            className="block h-5 w-5 rounded-full border-2 border-primary bg-white shadow-lg shadow-primary/20 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:ring-offset-2 focus:ring-offset-background"
          />
        ))}
      </SliderPrimitive.Root>
    );

    if (showTooltip) {
      return (
        <TooltipProvider>
          <Tooltip open={true}>
            <TooltipTrigger asChild>{slider}</TooltipTrigger>
            <TooltipContent side="top">
              {formatTooltip(currentValue[0])}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return slider;
  }
);

Slider.displayName = "Slider";
export default Slider;
