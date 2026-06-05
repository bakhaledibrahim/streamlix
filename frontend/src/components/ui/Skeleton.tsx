"use client";

import { cn } from "@/lib/utils";
import { type HTMLAttributes } from "react";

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

  return <div className={cn("skeleton", variants[variant], className)} />;
}

export function SkeletonCard() {
  return <div className="skeleton rounded-xl h-[300px] w-full" />;
}

export function MovieCardSkeleton() {
  return (
    <div className="flex-shrink-0 w-[160px] space-y-3">
      <div className="skeleton aspect-[2/3] rounded-xl" />
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-1/2 rounded" />
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[85vh] w-full">
      <Skeleton className="absolute inset-0 rounded-none" />
      <div className="absolute bottom-20 left-12 space-y-4 w-1/3 max-w-lg">
        <div className="skeleton h-12 w-3/4 rounded-lg" />
        <div className="skeleton h-6 w-1/2 rounded-lg" />
        <div className="skeleton h-4 w-full rounded-lg" />
        <div className="skeleton h-4 w-2/3 rounded-lg" />
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="min-h-screen space-y-8 p-8">
      <div className="skeleton h-[60vh] w-full rounded-2xl" />
      <div className="space-y-4 max-w-4xl">
        <div className="skeleton h-12 w-1/2 rounded-lg" />
        <div className="skeleton h-6 w-1/4 rounded-lg" />
        <div className="skeleton h-4 w-full rounded-lg" />
        <div className="skeleton h-4 w-3/4 rounded-lg" />
        <div className="skeleton h-4 w-2/3 rounded-lg" />
      </div>
    </div>
  );
}

export function StatsCardSkeleton() {
  return (
    <div className="stat-card space-y-3">
      <div className="skeleton h-4 w-1/2 rounded" />
      <div className="skeleton h-8 w-1/3 rounded" />
      <div className="skeleton h-3 w-2/3 rounded" />
    </div>
  );
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "skeleton h-3 rounded",
            i === lines - 1 ? "w-2/3" : "w-full"
          )}
        />
      ))}
    </div>
  );
}

export function SkeletonCircle({ size = "md", className }: { size?: "sm" | "md" | "lg"; className?: string }) {
  const sizeMap = { sm: "h-8 w-8", md: "h-12 w-12", lg: "h-20 w-20" };
  return <div className={cn("skeleton rounded-full", sizeMap[size], className)} />;
}

export function SkeletonHero({ className }: { className?: string }) {
  return (
    <div className={cn("relative h-[70vh] w-full overflow-hidden", className)}>
      <div className="skeleton absolute inset-0 rounded-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute bottom-16 left-8 right-8 space-y-4 max-w-2xl">
        <div className="skeleton h-10 w-2/3 rounded-lg" />
        <div className="skeleton h-5 w-1/3 rounded-lg" />
        <SkeletonText lines={2} className="w-3/4" />
        <div className="flex gap-3">
          <div className="skeleton h-10 w-32 rounded-full" />
          <div className="skeleton h-10 w-32 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonRow({ count = 4 }: { count?: number }) {
  return (
    <div className="flex gap-4 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex-shrink-0 w-[160px] space-y-3">
          <div className="skeleton aspect-[2/3] rounded-xl" />
          <div className="skeleton h-4 w-3/4 rounded" />
          <div className="skeleton h-3 w-1/2 rounded" />
        </div>
      ))}
    </div>
  );
}

export function BentoGridSkeleton({ items = 6 }: { items?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: items }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "skeleton rounded-2xl h-48",
            i === 0 && "sm:col-span-2 sm:row-span-2 h-96"
          )}
        />
      ))}
    </div>
  );
}
