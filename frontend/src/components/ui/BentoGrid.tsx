"use client";

import React, { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface BentoGridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: number;
  gap?: "sm" | "md" | "lg";
  animated?: boolean;
}

export function BentoGrid({
  className,
  children,
  cols = 4,
  gap = "md",
  animated = true,
  ...props
}: BentoGridProps) {
  const gapMap = {
    sm: "gap-2",
    md: "gap-4",
    lg: "gap-6",
  };

  const colsMap: Record<number, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    5: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
    6: "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
  };

  return (
    <div
      className={cn(
        "grid",
        colsMap[cols] || colsMap[4],
        gapMap[gap],
        className
      )}
      {...props}
    >
      {animated
        ? React.Children.map(children, (child, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              {child}
            </motion.div>
          ))
        : children}
    </div>
  );
}

interface BentoCardProps extends HTMLAttributes<HTMLDivElement> {
  featured?: boolean;
}

export function BentoCard({
  className,
  featured = false,
  children,
  ...props
}: BentoCardProps) {
  return (
    <div
      className={cn(
        "bento-card liquid-glass",
        featured && "sm:col-span-2 sm:row-span-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default BentoGrid;
