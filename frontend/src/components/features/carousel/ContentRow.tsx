"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { MediaCard, MovieCardSkeleton } from "@/components/features/cards/MediaCard";
import { ChevronLeft, ChevronRight, Film } from "lucide-react";
import type { MediaItem } from "@/types/api";
import type { LucideIcon } from "lucide-react";

interface ContentRowProps {
  title: string;
  items: MediaItem[];
  viewAllHref?: string;
  icon?: LucideIcon;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  cardSize?: "sm" | "md" | "lg" | "xl";
  autoplay?: boolean;
  autoplayInterval?: number;
}

const VISIBLE_CARDS = { desktop: 7, tablet: 5, mobile: 3 };
const CARD_WIDTH = 176;
const CARD_GAP = 12;

export function ContentRow({
  title, items, viewAllHref, icon: Icon, isLoading, isError,
  onRetry, cardSize = "md", autoplay = false, autoplayInterval = 4000
}: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState(0);
  const [scrollStart, setScrollStart] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const autoplayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const scroll = useCallback((direction: "left" | "right") => {
    if (!rowRef.current) return;
    const scrollAmount = rowRef.current.clientWidth * 0.6;
    rowRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  }, []);

  const handleScroll = useCallback(() => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeftArrow(scrollLeft > 10);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
  }, []);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!rowRef.current) return;
    setIsDragging(true);
    setDragStart(e.pageX);
    setScrollStart(rowRef.current.scrollLeft);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !rowRef.current) return;
    const walk = (e.pageX - dragStart) * 1.5;
    rowRef.current.scrollLeft = scrollStart - walk;
  }, [isDragging, dragStart, scrollStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") { scroll("left"); e.preventDefault(); }
    if (e.key === "ArrowRight") { scroll("right"); e.preventDefault(); }
  }, [scroll]);

  useEffect(() => {
    if (!autoplay || !items?.length || isLoading) return;
    autoplayTimerRef.current = setInterval(() => {
      if (!rowRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
      if (scrollLeft + clientWidth >= scrollWidth - 10) {
        rowRef.current.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        scroll("right");
      }
    }, autoplayInterval);
    return () => {
      if (autoplayTimerRef.current) clearInterval(autoplayTimerRef.current);
    };
  }, [autoplay, autoplayInterval, items?.length, isLoading, scroll]);

  const isEmpty = !isLoading && !isError && (!items || items.length === 0);

  return (
    <section
      className="relative group/row"
      onMouseEnter={() => setIsFocused(true)}
      onMouseLeave={() => { setIsFocused(false); handleMouseUp(); }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label={title}
    >
      <div className="flex items-center justify-between mb-4 px-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-2"
        >
          {Icon && <Icon className="w-5 h-5 text-primary-light" />}
          <h2 className="text-xl lg:text-2xl font-bold">{title}</h2>
          {!isLoading && items && (
            <span className="text-xs text-white/30 ml-1">
              {items.length} {items.length === 1 ? "item" : "items"}
            </span>
          )}
        </motion.div>
        <div className="flex items-center gap-3">
          {viewAllHref && (
            <Link
              href={viewAllHref}
              className="text-sm text-white/40 hover:text-primary-light transition-colors flex items-center gap-1"
            >
              See All
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      <div className="relative">
        <button
          onClick={() => scroll("left")}
          className={cn(
            "absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full glass flex items-center justify-center transition-all duration-300 hover:bg-white/20",
            showLeftArrow && isFocused ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>

        <div className="content-row">
          <div
            ref={rowRef}
            onScroll={handleScroll}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={cn(
              "flex gap-3 overflow-x-auto scrollbar-hide px-4 lg:px-8 py-2 select-none",
              isDragging && "cursor-grabbing"
            )}
            style={{ scrollBehavior: isDragging ? "auto" : "smooth" }}
          >
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => <MovieCardSkeleton key={i} size={cardSize} />)
            ) : isError ? (
              <div className="flex items-center justify-center w-full py-16">
                <div className="text-center space-y-3">
                  <Film className="w-10 h-10 text-white/20 mx-auto" />
                  <p className="text-white/40 text-sm">Failed to load content</p>
                  {onRetry && (
                    <button onClick={onRetry} className="btn-primary text-sm px-6 py-2">
                      Retry
                    </button>
                  )}
                </div>
              </div>
            ) : isEmpty ? (
              <div className="flex items-center justify-center w-full py-16">
                <div className="text-center space-y-2">
                  <Film className="w-10 h-10 text-white/20 mx-auto" />
                  <p className="text-white/40 text-sm">Nothing here yet</p>
                </div>
              </div>
            ) : (
              items.map((item, i) => (
                <MediaCard key={`${item.id}-${i}`} item={item} size={cardSize} index={i} />
              ))
            )}
          </div>
        </div>

        <button
          onClick={() => scroll("right")}
          className={cn(
            "absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full glass flex items-center justify-center transition-all duration-300 hover:bg-white/20",
            showRightArrow && isFocused ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5 text-white" />
        </button>
      </div>
    </section>
  );
}
