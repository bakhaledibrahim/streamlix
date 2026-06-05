"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { moviesApi, tvApi } from "@/services/endpoints";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { MovieCardSkeleton } from "@/components/ui/Skeleton";
import { cn, getBackdropUrl, getImageUrl, formatRating, getYear, truncate } from "@/lib/utils";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { Flame, Play, Info, Star, TrendingUp, ChevronRight } from "lucide-react";
import type { MediaItem } from "@/types/api";

type TimeWindow = "day" | "week";
type MediaTab = "all" | "movies" | "tv";

const rankColors = ["#FFD700", "#C0C0C0", "#CD7F32"];

export default function TrendingPage() {
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("day");
  const [mediaTab, setMediaTab] = useState<MediaTab>("all");
  const [visibleCount, setVisibleCount] = useState(20);

  const { data: movies, isLoading: mLoading } = useQuery({
    queryKey: ["movies", "trending", timeWindow],
    queryFn: () => moviesApi.getTrending(timeWindow),
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const { data: tv, isLoading: tLoading } = useQuery({
    queryKey: ["tv", "trending", timeWindow],
    queryFn: () => tvApi.getTrending(timeWindow),
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const isLoading = mLoading || tLoading;

  const allItems = useMemo(() => {
    const items: MediaItem[] = [];
    if (mediaTab === "all" || mediaTab === "movies") {
      (movies ?? []).forEach((m, i) => items.push({ ...m, mediaType: "movie", popularity: items.length + 1 }));
    }
    if (mediaTab === "all" || mediaTab === "tv") {
      (tv ?? []).forEach((t, i) => items.push({ ...t, mediaType: "tv", popularity: items.length + 1 }));
    }
    return items;
  }, [movies, tv, mediaTab]);

  const visibleItems = allItems.slice(0, visibleCount);
  const topItem = allItems[0];
  const heroItems = allItems.slice(1, 5);

  return (
    <div className="pb-16">
      {/* HERO SECTION */}
      {topItem && (
        <section className="relative h-[60vh] min-h-[400px] w-full overflow-hidden rounded-b-3xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={topItem.id + timeWindow + mediaTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0"
            >
              <Image
                src={getBackdropUrl(topItem.backdropPath)}
                alt={topItem.title || topItem.name || ""}
                fill
                priority
                unoptimized
                className="object-cover"
                onError={(e) => { (e.target as HTMLImageElement).src = "/images/placeholder.jpg"; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/20 to-transparent" />
            </motion.div>
          </AnimatePresence>

          <div className="absolute top-6 left-6 z-10">
            <span className="flex items-center gap-1.5 px-4 py-2 bg-accent/20 backdrop-blur-sm rounded-full text-accent text-sm font-semibold">
              <Flame className="w-4 h-4" /> #1 Trending
            </span>
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-8 lg:p-12 z-10">
            <div className="max-w-[1600px] mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <div className="flex items-center gap-2 text-xs text-white/50 mb-3">
                  <span className="px-2 py-0.5 bg-primary/20 text-primary-light rounded-full text-[10px] font-semibold">
                    {topItem.mediaType === "tv" ? "TV Series" : "Movie"}
                  </span>
                  <span>{getYear(topItem.releaseDate || topItem.firstAirDate)}</span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3 fill-accent text-accent" />
                    {formatRating(topItem.voteAverage)}
                  </span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-3 text-balance">
                  {topItem.title || topItem.name}
                </h1>
                {topItem.overview && (
                  <p className="text-sm lg:text-base text-white/60 max-w-xl mb-5 line-clamp-2">
                    {topItem.overview}
                  </p>
                )}
                <div className="flex items-center gap-3">
                  <Link href={`/${topItem.mediaType === "tv" ? "tv" : "movie"}/${topItem.id}`} className="btn-accent flex items-center gap-2">
                    <Play className="w-4 h-4 fill-current" /> Play
                  </Link>
                  <Link href={`/${topItem.mediaType === "tv" ? "tv" : "movie"}/${topItem.id}`} className="btn-secondary flex items-center gap-2">
                    <Info className="w-4 h-4" /> Details
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 -mt-8 relative z-20">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Flame className="w-7 h-7 text-accent" />
            <h1 className="text-3xl font-bold">Trending</h1>
          </div>
          <p className="text-white/40 text-sm sm:text-right">
            What&apos;s hot right now
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="pill-nav">
            <button onClick={() => { setTimeWindow("day"); setVisibleCount(20); }} className={cn("pill-nav-item", timeWindow === "day" && "pill-nav-item-active")}>
              Today
            </button>
            <button onClick={() => { setTimeWindow("week"); setVisibleCount(20); }} className={cn("pill-nav-item", timeWindow === "week" && "pill-nav-item-active")}>
              This Week
            </button>
          </div>
          <div className="pill-nav">
            <button onClick={() => { setMediaTab("all"); setVisibleCount(20); }} className={cn("pill-nav-item", mediaTab === "all" && "pill-nav-item-active")}>
              All
            </button>
            <button onClick={() => { setMediaTab("movies"); setVisibleCount(20); }} className={cn("pill-nav-item", mediaTab === "movies" && "pill-nav-item-active")}>
              Movies
            </button>
            <button onClick={() => { setMediaTab("tv"); setVisibleCount(20); }} className={cn("pill-nav-item", mediaTab === "tv" && "pill-nav-item-active")}>
              TV
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        ) : visibleItems.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {visibleItems.map((item, i) => (
                <motion.div
                  key={`${item.id}-${i}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.3 }}
                  className="relative group"
                >
                  <div className="relative">
                    <div className={cn(
                      "absolute -top-2 -left-2 z-20 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-lg",
                      i < 3
                        ? "text-white"
                        : "bg-white/10 text-white/70 backdrop-blur-sm"
                    )}
                      style={i < 3 ? { background: rankColors[i], color: i === 2 ? "#fff" : "#000" } : undefined}
                    >
                      #{i + 1}
                    </div>
                    <MediaCard item={item} size="md" />
                  </div>
                </motion.div>
              ))}
            </div>

            {visibleCount < allItems.length && (
              <div className="flex justify-center mt-12">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 20)}
                  className="btn-primary px-10 py-3 flex items-center gap-2"
                >
                  Load More <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <Flame className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-xl text-white/30">No trending content right now</p>
          </div>
        )}
      </div>
    </div>
  );
}
