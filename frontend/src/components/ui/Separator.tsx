"use client";

import { cn } from "@/lib/utils";

interface SeparatorProps {
  className?: string;
  text?: string;
  gradient?: boolean;
  orientation?: "horizontal" | "vertical";
}

export function Separator({
  className,
  text,
  gradient = false,
  orientation = "horizontal",
}: SeparatorProps) {
  if (orientation === "vertical") {
    return (
      <div
        className={cn(
          "h-full w-px",
          gradient
            ? "bg-gradient-to-b from-transparent via-white/10 to-transparent"
            : "bg-white/10",
          className
        )}
      />
    );
  }

  if (text) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <div
          className={cn(
            "flex-1 h-px",
            gradient
              ? "bg-gradient-to-r from-transparent via-white/10 to-white/5"
              : "bg-white/10"
          )}
        />
        <span className="text-xs font-medium text-white/30 whitespace-nowrap">
          {text}
        </span>
        <div
          className={cn(
            "flex-1 h-px",
            gradient
              ? "bg-gradient-to-r from-white/5 via-white/10 to-transparent"
              : "bg-white/10"
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "h-px w-full",
        gradient
          ? "bg-gradient-to-r from-transparent via-white/10 to-transparent"
          : "bg-white/10",
        className
      )}
    />
  );
}

export default Separator;
