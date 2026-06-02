"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  variant?: "card" | "text" | "circle" | "rect";
}

export function Skeleton({ className, variant = "rect" }: SkeletonProps) {
  const variants = {
    card: "h-[300px] w-full rounded-xl",
    text: "h-4 w-full rounded",
    circle: "h-10 w-10 rounded-full",
    rect: "h-full w-full rounded-lg",
  };

  return (
    <div className={cn("skeleton", variants[variant], className)} />
  );
}

export function MovieCardSkeleton() {
  return (
    <div className="flex-shrink-0 w-[200px] space-y-3">
      <Skeleton className="h-[300px] w-full rounded-xl" />
      <Skeleton variant="text" className="w-3/4" />
      <Skeleton variant="text" className="w-1/2" />
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[85vh] w-full">
      <Skeleton className="absolute inset-0 rounded-none" />
      <div className="absolute bottom-20 left-12 space-y-4 w-1/3">
        <Skeleton variant="text" className="h-12" />
        <Skeleton variant="text" className="h-6 w-3/4" />
        <Skeleton variant="text" className="h-6 w-1/2" />
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="min-h-screen space-y-8 p-8">
      <Skeleton className="h-[60vh] w-full rounded-2xl" />
      <div className="space-y-4 max-w-4xl">
        <Skeleton variant="text" className="h-12 w-1/2" />
        <Skeleton variant="text" className="h-6 w-1/4" />
        <Skeleton variant="text" className="h-4 w-full" />
        <Skeleton variant="text" className="h-4 w-3/4" />
        <Skeleton variant="text" className="h-4 w-2/3" />
      </div>
    </div>
  );
}
