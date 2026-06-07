"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Film, Tv, ListOrdered, Clapperboard } from "lucide-react";
import { discoverApi } from "@/services/endpoints";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { MovieCardSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { MediaItem } from "@/types/api";

const MOVIE_SORT = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "primary_release_date.desc", label: "Release Date" },
  { value: "title.asc", label: "Title A-Z" },
  { value: "title.desc", label: "Title Z-A" },
];

const TV_SORT = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "first_air_date.desc", label: "First Air Date" },
  { value: "name.asc", label: "Name A-Z" },
  { value: "name.desc", label: "Name Z-A" },
];

export default function AnimationsPage() {
  const [mediaType, setMediaType] = useState<"movies" | "tv">("movies");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [page, setPage] = useState(1);

  const sortOptions = mediaType === "movies" ? MOVIE_SORT : TV_SORT;

  useEffect(() => {
    if (!sortOptions.find((o) => o.value === sortBy)) {
      setSortBy("popularity.desc");
    }
  }, [mediaType]);

  const movieParams = useMemo(() => ({ sort_by: sortBy, page: String(page), with_genres: "16" }), [sortBy, page]);
  const tvParams = useMemo(() => ({ sort_by: sortBy, page: String(page), with_genres: "16" }), [sortBy, page]);

  const movieQuery = useQuery({
    queryKey: ["animations", "movies", sortBy, page],
    queryFn: () => discoverApi.movies(movieParams),
    select: (res) => res.data.data as { results: MediaItem[]; page: number; totalPages: number } | undefined,
    enabled: mediaType === "movies",
  });

  const tvQuery = useQuery({
    queryKey: ["animations", "tv", sortBy, page],
    queryFn: () => discoverApi.tv(tvParams),
    select: (res) => res.data.data as { results: MediaItem[]; page: number; totalPages: number } | undefined,
    enabled: mediaType === "tv",
  });

  const active = mediaType === "movies" ? movieQuery : tvQuery;
  const results = (active.data?.results || []).map((item: MediaItem) => ({
    ...item,
    mediaType: mediaType === "tv" ? "tv" : "movie",
  }));
  const totalPages = active.data?.totalPages || 1;

  const handleMediaTypeChange = useCallback((type: "movies" | "tv") => {
    setMediaType(type);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value);
    setPage(1);
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 lg:px-8">
      <div className="max-w-[1600px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Clapperboard className="w-5 h-5 text-primary-light" />
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">Browse</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold">Animations</h1>
          <p className="text-white/40 mt-1">Discover animated movies and TV series</p>
        </motion.div>

        <div className="flex flex-wrap items-center gap-4 mb-8">
          <div className="pill-nav">
            <button
              onClick={() => handleMediaTypeChange("movies")}
              className={cn("pill-nav-item flex items-center gap-1.5 px-5", mediaType === "movies" && "pill-nav-item-active")}
            >
              <Film className="w-3.5 h-3.5" /> Movies
            </button>
            <button
              onClick={() => handleMediaTypeChange("tv")}
              className={cn("pill-nav-item flex items-center gap-1.5 px-5", mediaType === "tv" && "pill-nav-item-active")}
            >
              <Tv className="w-3.5 h-3.5" /> TV Series
            </button>
          </div>

          <div className="flex items-center gap-2">
            <ListOrdered className="w-4 h-4 text-white/40" />
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="glass-select text-sm py-1.5 px-3"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {active.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <MovieCardSkeleton key={i} />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="text-center py-20">
            <Clapperboard className="w-16 h-16 mx-auto text-white/10 mb-4" />
            <p className="text-white/40">No animations found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.map((item) => (
                <MediaCard key={item.id} item={item} variant="portrait" />
              ))}
            </div>

            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1 || active.isFetching}
                className="btn-secondary px-4 py-2 text-sm disabled:opacity-30"
              >
                Previous
              </button>
              <span className="text-sm text-white/40 px-3">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || active.isFetching}
                className="btn-secondary px-4 py-2 text-sm disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
