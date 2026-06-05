"use client";

import { cn } from "@/lib/utils";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { getImageUrl, getYear, formatRating } from "@/lib/utils";

interface HoverCardProps extends HoverCardPrimitive.HoverCardProps {
  openDelay?: number;
  closeDelay?: number;
}

export function HoverCard({
  children,
  openDelay = 300,
  closeDelay = 200,
  ...props
}: HoverCardProps) {
  return (
    <HoverCardPrimitive.Root
      openDelay={openDelay}
      closeDelay={closeDelay}
      {...props}
    >
      {children}
    </HoverCardPrimitive.Root>
  );
}

export const HoverCardTrigger = HoverCardPrimitive.Trigger;

interface HoverCardContentProps extends HoverCardPrimitive.HoverCardContentProps {
  className?: string;
}

export function HoverCardContent({
  className,
  sideOffset = 12,
  children,
  ...props
}: HoverCardContentProps) {
  return (
    <HoverCardPrimitive.Portal>
      <HoverCardPrimitive.Content
        sideOffset={sideOffset}
        asChild
        {...props}
      >
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={cn(
            "z-50 w-[280px] overflow-hidden rounded-2xl border border-white/10 bg-surface/95 backdrop-blur-2xl shadow-2xl",
            className
          )}
        >
          {children}
        </motion.div>
      </HoverCardPrimitive.Content>
    </HoverCardPrimitive.Portal>
  );
}

interface MediaPreviewProps {
  title: string;
  posterPath?: string | null;
  rating?: number;
  year?: string | null;
  overview?: string | null;
  mediaType?: "movie" | "tv";
  className?: string;
}

export function MediaPreview({
  title,
  posterPath,
  rating = 0,
  year,
  overview,
  mediaType = "movie",
  className,
}: MediaPreviewProps) {
  return (
    <div className={cn(className)}>
      <div className="relative h-[160px] overflow-hidden">
        <img
          src={getImageUrl(posterPath ?? null, "w342")}
          alt={title}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface/90 via-surface/30 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <p className="text-sm font-semibold text-white truncate">{title}</p>
          <div className="mt-1 flex items-center gap-2 text-xs text-white/50">
            {rating > 0 && (
              <span className="flex items-center gap-1">
                <Star className="h-3 w-3 fill-warning text-warning" />
                {formatRating(rating)}
              </span>
            )}
            {year && <span>{getYear(year)}</span>}
            <span className="uppercase text-[10px] tracking-wider text-white/30">
              {mediaType}
            </span>
          </div>
        </div>
      </div>
      {overview && (
        <div className="px-3 py-2">
          <p className="text-xs text-white/60 leading-relaxed truncate-3">
            {overview}
          </p>
        </div>
      )}
    </div>
  );
}

export { HoverCardPrimitive };
