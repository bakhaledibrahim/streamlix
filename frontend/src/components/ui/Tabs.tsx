"use client";

import { forwardRef, useState, useRef, useEffect, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { motion } from "framer-motion";
import { cva, type VariantProps } from "class-variance-authority";

const tabsListVariants = cva("relative flex shrink-0", {
  variants: {
    variant: {
      pill: "p-1 bg-white/5 rounded-full border border-white/5 gap-1",
      underline:
        "border-b border-white/5 gap-0",
      card: "gap-0",
    },
  },
  defaultVariants: {
    variant: "pill",
  },
});

const tabsTriggerVariants = cva(
  "relative inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-200 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        pill:
          "rounded-full px-4 py-2 text-sm text-white/50 hover:text-white/80 data-[state=active]:text-white",
        underline:
          "rounded-none px-4 py-3 text-sm text-white/50 hover:text-white/80 data-[state=active]:text-white border-b-2 border-transparent data-[state=active]:border-primary",
        card:
          "rounded-t-lg px-4 py-3 text-sm text-white/50 hover:text-white/80 data-[state=active]:text-white bg-transparent data-[state=active]:bg-white/5 border border-transparent data-[state=active]:border-white/10",
      },
    },
    defaultVariants: {
      variant: "pill",
    },
  }
);

interface TabsProps
  extends TabsPrimitive.TabsProps,
    VariantProps<typeof tabsListVariants> {
  scrollable?: boolean;
}

export function Tabs({
  className,
  variant = "pill",
  scrollable = false,
  children,
  ...props
}: TabsProps) {
  return (
    <TabsPrimitive.Root className={cn("w-full", className)} {...props}>
      {children}
    </TabsPrimitive.Root>
  );
}

interface TabsListProps
  extends TabsPrimitive.TabsListProps,
    VariantProps<typeof tabsListVariants> {
  scrollable?: boolean;
}

export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, variant = "pill", scrollable = false, children, ...props }, ref) => {
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!scrollable || !listRef.current) return;
      const el = listRef.current;
      const handleWheel = (e: WheelEvent) => {
        if (Math.abs(e.deltaY) > 0) {
          e.preventDefault();
          el.scrollLeft += e.deltaY;
        }
      };
      el.addEventListener("wheel", handleWheel, { passive: false });
      return () => el.removeEventListener("wheel", handleWheel);
    }, [scrollable]);

    return (
      <TabsPrimitive.List
        ref={(node) => {
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
          (listRef as any).current = node;
        }}
        className={cn(
          tabsListVariants({ variant }),
          scrollable && "overflow-x-auto scrollbar-hide",
          className
        )}
        {...props}
      >
        {children}
      </TabsPrimitive.List>
    );
  }
);

TabsList.displayName = "TabsList";

interface TabsTriggerProps
  extends TabsPrimitive.TabsTriggerProps,
    VariantProps<typeof tabsTriggerVariants> {
  icon?: ReactNode;
}

export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, variant = "pill", icon, children, ...props }, ref) => {
    return (
      <TabsPrimitive.Trigger
        ref={ref}
        className={cn(tabsTriggerVariants({ variant }), className)}
        {...props}
      >
        {icon && <span className="mr-2 h-4 w-4">{icon}</span>}
        {children}
      </TabsPrimitive.Trigger>
    );
  }
);

TabsTrigger.displayName = "TabsTrigger";

interface TabsContentProps extends TabsPrimitive.TabsContentProps {}

export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <TabsPrimitive.Content
        ref={ref}
        className={cn("mt-4 focus-visible:outline-none", className)}
        {...props}
      >
        {children}
      </TabsPrimitive.Content>
    );
  }
);

TabsContent.displayName = "TabsContent";


