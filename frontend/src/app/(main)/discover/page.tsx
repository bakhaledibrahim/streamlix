"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { discoverApi, genresApi } from "@/services/endpoints";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { motion } from "framer-motion";
import { Filter, X, SlidersHorizontal } from "lucide-react";

export default function DiscoverPage() {
  const [mediaType, setMediaType] = useState<"movies" | "tv">("movies");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [showFilters, setShowFilters] = useState(false);

  const { data: genreData } = useQuery({
    queryKey: ["genres", mediaType],
    queryFn: () => (mediaType === "movies" ? genresApi.movies() : genresApi.tv()),
    select: (res) => res.data.data?.genres || [],
  });

  const params: Record<string, string> = {
    sort_by: sortBy,
    page: "1",
  };
  if (selectedGenres.length) params.with_genres = selectedGenres.join(",");

  const { data: results, isLoading } = useQuery({
    queryKey: ["discover", mediaType, params],
    queryFn: () =>
      mediaType === "movies"
        ? discoverApi.movies(params)
        : discoverApi.tv(params),
    select: (res) => res.data.data?.results || [],
  });

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const sortOptions = [
    { value: "popularity.desc", label: "Popularity" },
    { value: "vote_average.desc", label: "Rating" },
    { value: "release_date.desc", label: "Release Date" },
    { value: "title.asc", label: "Title A-Z" },
  ];

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Discover</h1>
          <p className="text-white/40 mt-1">Find your next favorite</p>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="lg:hidden btn-secondary flex items-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setMediaType("movies")}
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
            mediaType === "movies"
              ? "bg-primary text-white"
              : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
          }`}
        >
          Movies
        </button>
        <button
          onClick={() => setMediaType("tv")}
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
            mediaType === "tv"
              ? "bg-primary text-white"
              : "bg-white/5 text-white/60 hover:text-white hover:bg-white/10"
          }`}
        >
          TV Series
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters - Desktop */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <div className="glass rounded-2xl p-6 space-y-6 sticky top-24">
            <h3 className="font-semibold flex items-center gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </h3>

            <div>
              <label className="block text-sm text-white/50 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-primary/50"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-white/50 mb-2">Genres</label>
              <div className="flex flex-wrap gap-2">
                {genreData?.map((genre: any) => (
                  <button
                    key={genre.id}
                    onClick={() => toggleGenre(genre.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      selectedGenres.includes(genre.id)
                        ? "bg-primary/30 text-primary-light border border-primary/50"
                        : "bg-white/5 text-white/50 border border-white/10 hover:bg-white/10"
                    }`}
                  >
                    {genre.name}
                  </button>
                ))}
              </div>
            </div>

            {selectedGenres.length > 0 && (
              <button
                onClick={() => setSelectedGenres([])}
                className="text-sm text-white/40 hover:text-white transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>

        {/* Mobile Filter Overlay */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-2xl p-6 overflow-y-auto"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Filters</h3>
              <button onClick={() => setShowFilters(false)} className="p-2 rounded-full hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-6">
              <div>
                <label className="block text-sm text-white/50 mb-2">Sort By</label>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white">
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/50 mb-2">Genres</label>
                <div className="flex flex-wrap gap-2">
                  {genreData?.map((genre: any) => (
                    <button key={genre.id} onClick={() => toggleGenre(genre.id)}
                      className={`px-4 py-2 rounded-full text-sm ${
                        selectedGenres.includes(genre.id) ? "bg-primary text-white" : "bg-white/10 text-white/70"
                      }`}>
                      {genre.name}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => { setSelectedGenres([]); setShowFilters(false); }} className="w-full py-3 bg-white/10 rounded-xl text-sm">Apply Filters</button>
            </div>
          </motion.div>
        )}

        {/* Results */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 15 }).map((_, i) => (
                <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
              ))}
            </div>
          ) : results?.length > 0 ? (
            <>
              <p className="text-sm text-white/40 mb-4">{results.length} results</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {results.map((item: any, i: number) => (
                  <MediaCard key={item.id} item={{ ...item, mediaType: mediaType === "movies" ? "movie" : "tv" }} index={i} />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-20 text-white/30">
              <p className="text-xl">No results found</p>
              <p className="mt-2">Try adjusting your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
