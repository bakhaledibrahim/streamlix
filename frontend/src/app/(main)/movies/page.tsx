"use client";

import { useQuery } from "@tanstack/react-query";
import { moviesApi } from "@/services/endpoints";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { Skeleton } from "@/components/ui/Skeleton";

export default function MoviesPage() {
  const { data: trending, isLoading: tLoading } = useQuery({
    queryKey: ["movies", "trending", "week"],
    queryFn: () => moviesApi.getTrending("week"),
    select: (res) => res.data.data?.results,
  });

  const { data: popular } = useQuery({
    queryKey: ["movies", "popular"],
    queryFn: () => moviesApi.getPopular(),
    select: (res) => res.data.data?.results,
  });

  const { data: topRated } = useQuery({
    queryKey: ["movies", "top-rated"],
    queryFn: () => moviesApi.getTopRated(),
    select: (res) => res.data.data?.results,
  });

  const { data: upcoming } = useQuery({
    queryKey: ["movies", "upcoming"],
    queryFn: () => moviesApi.getUpcoming(),
    select: (res) => res.data.data?.results,
  });

  const { data: nowPlaying } = useQuery({
    queryKey: ["movies", "now-playing"],
    queryFn: () => moviesApi.getNowPlaying(),
    select: (res) => res.data.data?.results,
  });

  if (tLoading) {
    return (
      <div className="space-y-8 p-8">
        {[1, 2, 3, 4, 5].map((i) => (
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
      <div className="px-4 lg:px-8">
        <h1 className="text-3xl font-bold mb-2">Movies</h1>
        <p className="text-white/40">Discover the latest and greatest movies</p>
      </div>

      {trending && <ContentRow title="Trending This Week" items={trending} />}
      {nowPlaying && <ContentRow title="Now Playing" items={nowPlaying} />}
      {popular && <ContentRow title="Popular Movies" items={popular} />}
      {topRated && <ContentRow title="Top Rated" items={topRated} />}
      {upcoming && <ContentRow title="Upcoming" items={upcoming} />}
    </div>
  );
}
