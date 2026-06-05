"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { moviesApi } from "@/services/endpoints";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { Skeleton } from "@/components/ui/Skeleton";
import { Calendar } from "lucide-react";

export default function NewReleasesPage() {
  const { data: nowPlaying, isLoading: npLoading } = useQuery({
    queryKey: ["movies", "now-playing"],
    queryFn: () => moviesApi.getNowPlaying(),
    select: (res) => res.data.data?.results,
  });

  const { data: upcoming, isLoading: upLoading } = useQuery({
    queryKey: ["movies", "upcoming"],
    queryFn: () => moviesApi.getUpcoming(),
    select: (res) => res.data.data?.results,
  });

  const isLoading = npLoading || upLoading;

  if (isLoading) {
    return (
      <div className="space-y-8 p-8 max-w-[1600px] mx-auto">
        <Skeleton className="h-10 w-56 mb-8" />
        {[1, 2].map((i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="h-8 w-48" />
            <div className="flex gap-3">
              {[1, 2, 3, 4, 5, 6].map((j) => (
                <Skeleton key={j} className="w-[200px] h-[300px] rounded-xl flex-shrink-0" />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="py-6 space-y-10">
      <div className="px-4 lg:px-8 max-w-[1600px] mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="w-6 h-6 text-primary-light" />
          <h1 className="text-3xl font-bold">New Releases</h1>
        </div>
        <p className="text-white/40">Latest movies in theaters and coming soon</p>
      </div>

      {(nowPlaying?.length ?? 0) === 0 && (upcoming?.length ?? 0) === 0 ? (
        <div className="text-center py-20">
          <Calendar className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No new releases found</p>
        </div>
      ) : (
        <>
          {nowPlaying && <ContentRow title="Now Playing" items={nowPlaying} />}
          {upcoming && <ContentRow title="Coming Soon" items={upcoming} />}
        </>
      )}
    </div>
  );
}
