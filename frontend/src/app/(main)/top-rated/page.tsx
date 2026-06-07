"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { moviesApi, tvApi } from "@/services/endpoints";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { MovieCardSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import type { MediaItem } from "@/types/api";

type MediaType = "movies" | "tv";
type SortKey = "rating" | "votes" | "date";

export default function TopRatedPage() {
  const [mediaType, setMediaType] = useState<MediaType>("movies");
  const [sortBy, setSortBy] = useState<SortKey>("rating");

  const { data: movies, isLoading: mLoading } = useQuery({
    queryKey: ["movies", "top-rated"],
    queryFn: () => moviesApi.getTopRated(),
    enabled: mediaType === "movies",
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const { data: tv, isLoading: tLoading } = useQuery({
    queryKey: ["tv", "top-rated"],
    queryFn: () => tvApi.getTopRated(),
    enabled: mediaType === "tv",
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const isLoading = mediaType === "movies" ? mLoading : tLoading;
  const items = mediaType === "movies" ? movies : tv;

  const sorted = useMemo(() => {
    if (!items) return [];
    const copy = [...items];
    switch (sortBy) {
      case "rating":
        return copy.sort((a, b) => b.voteAverage - a.voteAverage);
      case "votes":
        return copy.sort((a, b) => b.voteCount - a.voteCount);
      case "date":
        return copy.sort((a, b) => {
          const da = a.releaseDate || a.firstAirDate || "";
          const db = b.releaseDate || b.firstAirDate || "";
          return db.localeCompare(da);
        });
      default:
        return copy;
    }
  }, [items, sortBy]);

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-1">
        <Star className="w-7 h-7 text-accent" />
        <h1 className="text-3xl font-bold">Top Rated</h1>
      </div>
      <p className="text-white/40 mb-6">The best of the best</p>

      <div className="flex flex-wrap items-center gap-4 mb-8">
        <div className="pill-nav">
          <button
            onClick={() => setMediaType("movies")}
            className={cn("pill-nav-item", mediaType === "movies" && "pill-nav-item-active")}
          >
            Movies
          </button>
          <button
            onClick={() => setMediaType("tv")}
            className={cn("pill-nav-item", mediaType === "tv" && "pill-nav-item-active")}
          >
            TV
          </button>
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          className="glass-select text-sm"
        >
          <option value="rating">Rating</option>
          <option value="votes">Vote Count</option>
          <option value="date">Release Date</option>
        </select>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : sorted.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
        >
          {sorted.map((item, i) => (
            <div key={item.id} className="relative">
              <span className="absolute -top-1 -right-1 z-10 badge-primary text-[10px] px-2 py-0.5">
                {item.voteAverage.toFixed(1)}
              </span>
              <MediaCard item={{ ...item, mediaType: mediaType === "tv" ? "tv" : "movie" }} size="md" index={i} />
            </div>
          ))}
        </motion.div>
      ) : (
        <div className="text-center py-20">
          <Star className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No top rated content yet</p>
        </div>
      )}
    </div>
  );
}
