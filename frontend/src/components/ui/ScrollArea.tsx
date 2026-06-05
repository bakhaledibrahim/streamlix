"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";

interface ScrollAreaProps extends ScrollAreaPrimitive.ScrollAreaProps {
  className?: string;
  viewportClassName?: string;
  orientation?: "vertical" | "horizontal" | "both";
  type?: "auto" | "scroll" | "always" | "hover";
  hideDelay?: number;
  children: React.ReactNode;
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(
  (
    {
      className,
      viewportClassName,
      orientation = "vertical",
      type = "hover",
      hideDelay = 600,
      children,
      ...props
    },
    ref
  ) => {
    const scrollbarOrientation =
      orientation === "both" ? "vertical" : orientation;

    return (
      <ScrollAreaPrimitive.Root
        ref={ref}
        className={cn("relative overflow-hidden", className)}
        type={type}
        scrollHideDelay={hideDelay}
        {...props}
      >
        <ScrollAreaPrimitive.Viewport
          className={cn(
            "h-full w-full rounded-[inherit]",
            orientation === "both" && "overflow-x-scroll",
            viewportClassName
          )}
        >
          {children}
        </ScrollAreaPrimitive.Viewport>
        <ScrollBar orientation={scrollbarOrientation as "vertical" | "horizontal"} />
        {orientation === "both" && (
          <ScrollBar orientation="horizontal" />
        )}
        <ScrollAreaPrimitive.Corner className="bg-white/5" />
      </ScrollAreaPrimitive.Root>
    );
  }
);

ScrollArea.displayName = "ScrollArea";

interface ScrollBarProps extends ScrollAreaPrimitive.ScrollAreaScrollbarProps {
  orientation?: "vertical" | "horizontal";
}

export const ScrollBar = forwardRef<HTMLDivElement, ScrollBarProps>(
  ({ className, orientation = "vertical", ...props }, ref) => {
    return (
      <ScrollAreaPrimitive.Scrollbar
        ref={ref}
        orientation={orientation}
        className={cn(
          "flex touch-none select-none transition-all duration-300",
          orientation === "vertical" && "h-full w-2 px-0.5",
          orientation === "horizontal" && "h-2 flex-col px-0.5",
          "data-[state=hidden]:opacity-0 data-[state=visible]:opacity-100",
          className
        )}
        {...props}
      >
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors" />
      </ScrollAreaPrimitive.Scrollbar>
    );
  }
);

ScrollBar.displayName = "ScrollBar";

export { ScrollAreaPrimitive };
export default ScrollArea;
