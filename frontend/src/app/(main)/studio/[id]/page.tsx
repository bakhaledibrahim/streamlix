"use client";

import { useState } from "react";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { companiesApi, discoverApi } from "@/services/endpoints";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { MovieCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { Building2, Film, Tv, ChevronDown, Loader2 } from "lucide-react";
import { cn, getImageUrl } from "@/lib/utils";
import type { MediaItem } from "@/types/api";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Popular" },
  { value: "vote_average.desc", label: "Top Rated" },
  { value: "primary_release_date.desc", label: "Newest" },
  { value: "revenue.desc", label: "Revenue" },
];

export default function StudioPage() {
  const params = useParams();
  const id = Number(params.id);
  const [mediaType, setMediaType] = useState<"movies" | "tv">("movies");
  const [sortBy, setSortBy] = useState("popularity.desc");

  const { data: company } = useQuery({
    queryKey: ["company", id],
    queryFn: () => companiesApi.getDetails(id!),
    select: (res) => res?.data?.data,
  });

  const queryKey = ["discover", mediaType, "company", id, sortBy];

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam = 1 }) => {
      const params = {
        with_companies: String(id),
        sort_by: sortBy,
        page: String(pageParam),
      };
      return (mediaType === "movies" ? discoverApi.movies(params) : discoverApi.tv(params));
    },
    getNextPageParam: (lastPage) => {
      const info = lastPage?.data?.data;
      if (!info || !info.page || !info.totalPages) return undefined;
      return info.page < info.totalPages ? info.page + 1 : undefined;
    },
    initialPageParam: 1,
  });

  const allResults: MediaItem[] =
    data?.pages.flatMap((page) =>
      (page?.data?.data?.results || []).map((item: MediaItem) => ({
        ...item,
        mediaType: mediaType === "movies" ? "movie" : "tv",
      }))
    ) || [];

  const loadedCount = allResults.length;

  const handleMediaTypeChange = (type: "movies" | "tv") => {
    setMediaType(type);
    setSortBy("popularity.desc");
  };

  const handleSortChange = (value: string) => {
    setSortBy(value);
  };

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      {/* Studio Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <div className="flex items-center gap-6">
          <div className="w-28 h-28 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center flex-shrink-0 p-3">
            {company?.logoPath ? (
              <Image
                src={getImageUrl(company.logoPath, "w300")}
                alt={company.name || ""}
                width={100}
                height={80}
                unoptimized
                className="object-contain max-h-full max-w-full"
              />
            ) : (
              <Building2 className="w-12 h-12 text-white/40" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Building2 className="w-5 h-5 text-accent" />
              <h1 className="text-3xl font-bold">{company?.name || <Skeleton className="h-8 w-48" />}</h1>
            </div>
            {company?.originCountry && (
              <p className="text-sm text-white/40">{company.originCountry.replace("US", "United States")}</p>
            )}
            {company?.description && (
              <p className="text-sm text-white/50 mt-2 max-w-2xl line-clamp-2">{company.description}</p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Tabs & Controls */}
      <div className="flex items-center gap-4 mb-6 flex-wrap">
        <div className="pill-nav flex items-center gap-1.5 px-1">
          <button
            onClick={() => handleMediaTypeChange("movies")}
            className={cn(
              "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
              mediaType === "movies" ? "bg-accent text-white" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <Film className="w-3.5 h-3.5 inline mr-1.5" />
            Movies
          </button>
          <button
            onClick={() => handleMediaTypeChange("tv")}
            className={cn(
              "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
              mediaType === "tv" ? "bg-accent text-white" : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <Tv className="w-3.5 h-3.5 inline mr-1.5" />
            TV Shows
          </button>
        </div>

        <select
          value={sortBy}
          onChange={(e) => handleSortChange(e.target.value)}
          className="ml-auto px-3 py-1.5 rounded-lg bg-gray-800 border border-white/10 text-sm text-white focus:outline-none focus:border-accent/50 appearance-none cursor-pointer"
          style={{ colorScheme: "dark" }}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-gray-800 text-white">{opt.label}</option>
          ))}
        </select>
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {Array.from({ length: 15 }).map((_, i) => (
            <MovieCardSkeleton key={i} />
          ))}
        </div>
      ) : allResults.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {allResults.map((item, i) => (
              <MediaCard key={`${item.id}-${i}`} item={item} size="lg" index={i} />
            ))}
          </div>

          {/* Load More */}
          {hasNextPage && (
            <div className="flex items-center justify-center mt-8">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="btn-secondary flex items-center gap-2 px-6 py-2.5 text-sm disabled:opacity-50"
              >
                {isFetchingNextPage ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
                {isFetchingNextPage ? "Loading..." : `Load More (${loadedCount} loaded)`}
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Building2 className="w-16 h-16 text-white/10 mb-4" />
          <p className="text-white/40">No content found for this studio</p>
        </div>
      )}
    </div>
  );
}
