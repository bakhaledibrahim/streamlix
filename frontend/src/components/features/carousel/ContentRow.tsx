"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MediaItem } from "@/types/api";

interface ContentRowProps {
  title: string;
  items: MediaItem[];
  viewAllHref?: string;
}

export function ContentRow({ title, items, viewAllHref }: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!rowRef.current) return;
    const scrollAmount = 800;
    rowRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (!items?.length) return null;

  return (
    <section className="relative group/row">
      <div className="flex items-center justify-between mb-4 px-4 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-xl lg:text-2xl font-bold"
        >
          {title}
        </motion.h2>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="text-sm text-white/40 hover:text-primary-light transition-colors"
          >
            View All
          </Link>
        )}
      </div>

      <div className="relative">
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-0 bottom-0 z-10 w-12 bg-gradient-to-r from-background to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity flex items-center justify-start pl-2"
        >
          <ChevronLeft className="w-6 h-6 text-white/60" />
        </button>

        <div
          ref={rowRef}
          className="flex gap-3 overflow-x-auto scrollbar-hide px-4 lg:px-8 py-2"
        >
          {items.map((item, i) => (
            <MediaCard key={`${item.id}-${i}`} item={item} index={i} />
          ))}
        </div>

        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-0 bottom-0 z-10 w-12 bg-gradient-to-l from-background to-transparent opacity-0 group-hover/row:opacity-100 transition-opacity flex items-center justify-end pr-2"
        >
          <ChevronRight className="w-6 h-6 text-white/60" />
        </button>
      </div>
    </section>
  );
}
