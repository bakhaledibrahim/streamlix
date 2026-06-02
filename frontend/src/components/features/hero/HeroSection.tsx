"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { getImageUrl, getBackdropUrl, truncate, formatRating } from "@/lib/utils";
import { Play, BookmarkPlus, ChevronDown, Info } from "lucide-react";
import type { MediaItem } from "@/types/api";

interface HeroSectionProps {
  items: MediaItem[];
}

export function HeroSection({ items }: HeroSectionProps) {
  const [current, setCurrent] = useState(0);
  const featured = items?.slice(0, 5) || [];

  useEffect(() => {
    if (featured.length === 0) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % featured.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [featured.length]);

  if (!featured.length) return null;

  const item = featured[current];

  return (
    <section className="relative h-[75vh] sm:h-[85vh] w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <Image
            src={getBackdropUrl(item.backdropPath) || "/images/placeholder.jpg"}
            alt={item.title || item.name || ""}
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12 lg:p-16">
        <div className="max-w-[1600px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 text-xs font-semibold bg-primary/80 backdrop-blur-sm rounded-full">
                  Trending {item.mediaType === "tv" ? "TV" : "Movie"}
                </span>
                <span className="flex items-center gap-1 text-sm text-accent font-semibold">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  {formatRating(item.voteAverage)}
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold mb-4 text-balance leading-tight">
                {item.title || item.name}
              </h1>

              <p className="text-sm sm:text-base text-white/60 leading-relaxed mb-6 max-w-xl line-clamp-3">
                {truncate(item.overview, 200)}
              </p>

              <div className="flex items-center gap-3">
                <Link
                  href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.id}`}
                  className="btn-primary flex items-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Watch Now
                </Link>
                <Link
                  href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.id}`}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Info className="w-5 h-5" />
                  More Info
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots */}
          <div className="flex items-center gap-2 mt-8">
            {featured.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === current ? "w-10 bg-primary-light" : "w-4 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden sm:block animate-float">
        <ChevronDown className="w-6 h-6 text-white/30" />
      </div>
    </section>
  );
}
