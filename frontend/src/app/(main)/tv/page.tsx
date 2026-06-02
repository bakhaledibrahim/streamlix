"use client";

import { useQuery } from "@tanstack/react-query";
import { tvApi } from "@/services/endpoints";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { Skeleton } from "@/components/ui/Skeleton";

export default function TvPage() {
  const { data: trending } = useQuery({
    queryKey: ["tv", "trending", "week"],
    queryFn: () => tvApi.getTrending("week"),
    select: (res) => res.data.data?.results,
  });

  const { data: popular } = useQuery({
    queryKey: ["tv", "popular"],
    queryFn: () => tvApi.getPopular(),
    select: (res) => res.data.data?.results,
  });

  const { data: topRated } = useQuery({
    queryKey: ["tv", "top-rated"],
    queryFn: () => tvApi.getTopRated(),
    select: (res) => res.data.data?.results,
  });

  const { data: airingToday } = useQuery({
    queryKey: ["tv", "airing-today"],
    queryFn: () => tvApi.getAiringToday(),
    select: (res) => res.data.data?.results,
  });

  const { data: onTheAir } = useQuery({
    queryKey: ["tv", "on-the-air"],
    queryFn: () => tvApi.getOnTheAir(),
    select: (res) => res.data.data?.results,
  });

  return (
    <div className="py-6 space-y-10">
      <div className="px-4 lg:px-8">
        <h1 className="text-3xl font-bold mb-2">TV Series</h1>
        <p className="text-white/40">Explore the best TV shows</p>
      </div>

      {trending && <ContentRow title="Trending This Week" items={trending} />}
      {airingToday && <ContentRow title="Airing Today" items={airingToday} />}
      {onTheAir && <ContentRow title="Currently On Air" items={onTheAir} />}
      {popular && <ContentRow title="Popular Shows" items={popular} />}
      {topRated && <ContentRow title="Top Rated" items={topRated} />}
    </div>
  );
}
