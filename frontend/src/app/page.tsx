"use client";

import { useQuery } from "@tanstack/react-query";
import { homeApi, moviesApi, tvApi } from "@/services/endpoints";
import { HeroSection } from "@/components/features/hero/HeroSection";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { HeroSkeleton, MovieCardSkeleton } from "@/components/ui/Skeleton";
import { motion } from "framer-motion";
import { Sparkles, TrendingUp, Flame, Star, Clock, Film } from "lucide-react";

export default function HomePage() {
  const { data: home, isLoading: homeLoading } = useQuery({
    queryKey: ["home"],
    queryFn: () => homeApi.getHome(),
    select: (res) => res.data.data,
  });

  const { data: trendingMovies } = useQuery({
    queryKey: ["movies", "trending", "week"],
    queryFn: () => moviesApi.getTrending("week"),
    select: (res) => res.data.data?.results || [],
  });

  const { data: trendingTv } = useQuery({
    queryKey: ["tv", "trending", "week"],
    queryFn: () => tvApi.getTrending("week"),
    select: (res) => res.data.data?.results || [],
  });

  const featured = home?.trendingMovies || trendingMovies || [];

  const sections = [
    {
      title: "Trending Now",
      items: trendingMovies || [],
      icon: TrendingUp,
      viewAll: "/movies",
    },
    {
      title: "Popular TV Series",
      items: trendingTv || [],
      icon: Flame,
      viewAll: "/tv",
    },
    {
      title: "Top Rated Movies",
      items: home?.topRatedMovies || [],
      icon: Star,
      viewAll: "/movies?sort=top-rated",
    },
    {
      title: "Upcoming Releases",
      items: home?.upcomingMovies || [],
      icon: Clock,
      viewAll: "/movies?sort=upcoming",
    },
    {
      title: "Now Playing",
      items: home?.nowPlayingMovies || [],
      icon: Film,
      viewAll: "/movies?sort=now-playing",
    },
  ];

  if (homeLoading) {
    return (
      <div>
        <HeroSkeleton />
        <div className="space-y-8 mt-8 px-4 lg:px-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
              <div className="skeleton h-8 w-48 rounded" />
              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map((j) => (
                  <MovieCardSkeleton key={j} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <HeroSection items={featured} />

      <div className="space-y-10 -mt-20 relative z-10">
        {sections.map((section, i) =>
          section.items?.length > 0 ? (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <ContentRow
                title={section.title}
                items={section.items}
                viewAllHref={section.viewAll}
              />
            </motion.div>
          ) : null
        )}

        {/* Recommended Section */}
        {home?.popularMovies?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <ContentRow
              title="Recommended For You"
              items={home.popularMovies.slice(0, 10)}
              icon={<Sparkles className="w-5 h-5 text-primary-light" />}
              viewAllHref="/recommendations"
            />
          </motion.div>
        )}
      </div>
    </div>
  );
}
