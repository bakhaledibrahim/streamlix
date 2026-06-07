"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { homeApi, moviesApi, tvApi } from "@/services/endpoints";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { HeroSkeleton, MovieCardSkeleton } from "@/components/ui/Skeleton";

import { RatingCircle } from "@/components/ui/RatingCircle";
import { cn, getImageUrl, formatRating, getYear } from "@/lib/utils";
import {
  Play,
  Info,
  Bookmark,
  Heart,
  Share2,
  ChevronDown,
  Flame,
  Star,
  Film,
  Sparkles,
  Building2,
  Calendar,
  ChevronRight,
  PlayCircle,
  Watch,
} from "lucide-react";
import type { Studio } from "@/types/api";

const genreLabels = [
  { id: 28, name: "Action" },
  { id: 18, name: "Drama" },
  { id: 35, name: "Comedy" },
  { id: 53, name: "Thriller" },
  { id: 878, name: "Sci-Fi" },
  { id: 27, name: "Horror" },
  { id: 10749, name: "Romance" },
  { id: 16, name: "Animation" },
];

function StudioRow({ studios }: { studios: Studio[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="px-4 lg:px-8"
    >
      <div className="max-w-[1600px] mx-auto">
        <div className="flex items-center gap-3 mb-4">
          <Building2 className="w-5 h-5 text-accent" />
          <h2 className="text-xl lg:text-2xl font-bold">Featured Studios</h2>
          <Link href="/studios" className="ml-auto text-sm text-white/40 hover:text-white transition-colors flex items-center gap-1">
            View All <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
          {studios.map((studio) => (
            <Link
              key={studio.id}
              href={`/studio/${studio.id}`}
              className="flex-shrink-0 w-[140px] h-[100px] rounded-xl bg-white/10 border border-white/10 hover:border-accent/30 hover:bg-white/15 transition-all flex items-center justify-center p-3 group"
            >
              {studio.logoPath ? (
                <Image
                  src={getImageUrl(studio.logoPath, "w185")}
                  alt={studio.name}
                  width={120}
                  height={80}
                  unoptimized
                  className="object-contain max-h-[80px]"
                />
              ) : (
                <span className="text-sm text-white/40 group-hover:text-white/70 text-center font-medium transition-colors">
                  {studio.name}
                </span>
              )}
            </Link>
          ))}
          <Link
            href="/studios"
            className="flex-shrink-0 w-[100px] h-[100px] rounded-xl bg-accent/10 border border-accent/20 hover:bg-accent/20 transition-all flex items-center justify-center group"
          >
            <div className="text-center">
              <ChevronRight className="w-5 h-5 text-accent mx-auto group-hover:translate-x-0.5 transition-transform" />
              <span className="text-xs text-accent mt-1 block">All</span>
            </div>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function HomePage() {
  const [heroIndex, setHeroIndex] = useState(0);
  const [playingTrailer, setPlayingTrailer] = useState(false);
  const [trendingTab, setTrendingTab] = useState<"day" | "week">("day");
  const [topRatedTab, setTopRatedTab] = useState<"movies" | "tv">("movies");
  const heroTimerRef = useRef<NodeJS.Timeout | null>(null);

  const { data: home, isLoading: homeLoading } = useQuery({
    queryKey: ["home"],
    queryFn: () => homeApi.getHome(),
    select: (res) => res.data.data,
  });

  const { data: trendingMovies, isLoading: trendingMoviesLoading } = useQuery({
    queryKey: ["movies", "trending", "week"],
    queryFn: () => moviesApi.getTrending("week"),
    select: (res) => res.data.data?.results || [],
  });

  const { data: trendingDay, isLoading: trendingDayLoading } = useQuery({
    queryKey: ["movies", "trending", "day"],
    queryFn: () => moviesApi.getTrending("day"),
    select: (res) => res.data.data?.results || [],
  });

  const { data: topRatedMovies, isLoading: topRatedLoading } = useQuery({
    queryKey: ["movies", "topRated"],
    queryFn: () => moviesApi.getTopRated(),
    select: (res) => res.data.data?.results || [],
  });

  const { data: topRatedTv, isLoading: topRatedTvLoading } = useQuery({
    queryKey: ["tv", "topRated"],
    queryFn: () => tvApi.getTopRated(),
    select: (res) => res.data.data?.results || [],
  });

  const { data: upcomingMovies, isLoading: upcomingLoading } = useQuery({
    queryKey: ["movies", "upcoming"],
    queryFn: () => moviesApi.getUpcoming(),
    select: (res) => res.data.data?.results || [],
  });

  const { data: nowPlaying, isLoading: nowPlayingLoading } = useQuery({
    queryKey: ["movies", "nowPlaying"],
    queryFn: () => moviesApi.getNowPlaying(),
    select: (res) => res.data.data?.results || [],
  });

  const featured = useMemo(() => {
    const items = home?.trendingMovies || trendingMovies || [];
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 5);
  }, [home?.trendingMovies, trendingMovies]);

  useEffect(() => {
    if (featured.length === 0) return;
    featured.forEach((item) => {
      if (item?.backdropPath) {
        const img = document.createElement('img');
        img.src = getImageUrl(item.backdropPath, "original");
      }
    });
    setHeroIndex(0);
  }, [featured]);

  useEffect(() => {
    if (featured.length === 0) return;
    heroTimerRef.current = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % featured.length);
      setPlayingTrailer(false);
    }, 8000);
    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    };
  }, [featured.length]);

  const hiddenGems = useMemo(() => {
    const items = home?.topRatedMovies || topRatedMovies || [];
    return items
      .filter((item) => (item.popularity || 0) < 50 && (item.voteAverage || 0) > 7)
      .slice(0, 20);
  }, [home?.topRatedMovies, topRatedMovies]);

  const trendingItems = useMemo(() => {
    const items = trendingTab === "day" ? trendingDay : trendingMovies;
    return items || [];
  }, [trendingTab, trendingDay, trendingMovies]);

  const topRatedItems = useMemo(() => {
    return topRatedTab === "movies" ? (topRatedMovies || []) : (topRatedTv || []);
  }, [topRatedTab, topRatedMovies, topRatedTv]);

  const currentHero = featured[heroIndex];

  const isLoading = homeLoading && featured.length === 0;
  const hasData = featured.length > 0 || trendingMovies?.length || topRatedMovies?.length;

  if (isLoading && !hasData) {
    return (
      <div>
        <HeroSkeleton />
        <div className="space-y-8 mt-8 px-4 lg:px-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-4">
              <div className="skeleton h-8 w-48 rounded" />
              <div className="flex gap-3 overflow-hidden">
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

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
        <Sparkles className="w-16 h-16 text-primary mb-6" />
        <h1 className="text-4xl font-bold mb-3">Welcome to StreamFlix</h1>
        <p className="text-white/50 mb-8 max-w-md">Discover your next favorite movie or TV show. Start exploring now.</p>
        <Link href="/discover" className="btn-accent text-lg px-8 py-3">Start Exploring</Link>
      </div>
    );
  }

  return (
    <div>
      {/* CINEMATIC HERO */}
      {currentHero && (
        <section className="relative h-screen w-full overflow-hidden">
          <AnimatePresence mode="sync">
            <motion.div
              key={currentHero.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              <motion.div
                initial={{ scale: 1.15 }}
                animate={{ scale: 1 }}
                transition={{ duration: 8, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  key={currentHero.id}
                  src={getImageUrl(currentHero.backdropPath, "original")}
                  alt={currentHero.title || currentHero.name || ""}
                  fill
                  priority
                  unoptimized
                  className="object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/images/placeholder.jpg";
                  }}
                />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-transparent to-background" />
            </motion.div>
          </AnimatePresence>

          <div className="absolute top-4 left-4 z-20">
            <span className="px-3 py-1 text-xs font-semibold bg-primary/80 backdrop-blur-sm rounded-full">
              {currentHero.mediaType === "tv" ? "TV Series" : "Movie"}
            </span>
            {currentHero.releaseDate && new Date(currentHero.releaseDate) > new Date(Date.now() - 7 * 86400000) && (
              <span className="ml-2 px-3 py-1 text-xs font-semibold bg-accent/80 backdrop-blur-sm rounded-full">
                New Release
              </span>
            )}
          </div>

          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12 lg:p-16 z-10">
            <div className="max-w-[1600px] mx-auto">
              <AnimatePresence mode="sync">
                <motion.div
                  key={currentHero.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="max-w-2xl"
                >
                  <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-4 text-balance leading-tight">
                    {currentHero.title || currentHero.name}
                  </h1>

                  <div className="flex items-center gap-4 text-sm text-white/50 mb-4 flex-wrap">
                    {currentHero.releaseDate && (
                      <span className="text-white/70">{getYear(currentHero.releaseDate)}</span>
                    )}
                    <RatingCircle rating={currentHero.voteAverage} size="sm" />
                    <span className="text-accent font-semibold">{formatRating(currentHero.voteAverage)}</span>
                  </div>

                  {currentHero.overview && (
                    <p className="text-sm sm:text-base text-white/60 leading-relaxed mb-6 max-w-xl line-clamp-3">
                      {currentHero.overview}
                    </p>
                  )}

                  <div className="flex items-center gap-3 flex-wrap">
                    <Link
                      href={`/${currentHero.mediaType === "tv" ? "tv" : "movie"}/${currentHero.id}`}
                      className="btn-accent flex items-center gap-2 px-6 py-3"
                    >
                      <Play className="w-5 h-5 fill-current" />
                      Watch Now
                    </Link>
                    <button
                      onClick={() => setPlayingTrailer(!playingTrailer)}
                      className="btn-secondary flex items-center gap-2 px-6 py-3"
                    >
                      <PlayCircle className="w-5 h-5" />
                      Trailer
                    </button>
                    <button className="btn-icon w-10 h-10 flex items-center justify-center">
                      <Heart className="w-5 h-5" />
                    </button>
                    <button className="btn-icon w-10 h-10 flex items-center justify-center">
                      <Bookmark className="w-5 h-5" />
                    </button>
                    <button className="btn-icon w-10 h-10 flex items-center justify-center">
                      <Share2 className="w-5 h-5" />
                    </button>
                    <Link
                      href={`/${currentHero.mediaType === "tv" ? "tv" : "movie"}/${currentHero.id}`}
                      className="btn-icon w-10 h-10 flex items-center justify-center"
                    >
                      <Info className="w-5 h-5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-2 mt-10">
                {featured.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setHeroIndex(i); setPlayingTrailer(false); }}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-500",
                      i === heroIndex ? "w-12 bg-primary-light" : "w-3 bg-white/20 hover:bg-white/40"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 animate-bounce">
            <ChevronDown className="w-6 h-6 text-white/30" />
          </div>
        </section>
      )}

      <div className="space-y-12 sm:space-y-16 lg:space-y-20 pt-8 pb-20 px-0">
        {/* TRENDING NOW WITH TABS */}
        {(trendingMovies?.length ?? 0) > 0 && (
          <ContentRow
            title="Trending Now"
            items={trendingItems}
            icon={Flame}
            viewAllHref="/trending"
            isLoading={trendingMoviesLoading || trendingDayLoading}
          />
        )}

        {/* TOP RATED */}
        {topRatedItems.length > 0 && (
          <ContentRow
            title="Top Rated"
            items={topRatedItems}
            icon={Star}
            viewAllHref="/top-rated"
            isLoading={topRatedLoading || topRatedTvLoading}
          />
        )}

        {/* NEW RELEASES */}
        {nowPlaying && nowPlaying.length > 0 && (
          <ContentRow
            title="New Releases"
            items={nowPlaying}
            icon={Calendar}
            viewAllHref="/new-releases"
            isLoading={nowPlayingLoading}
          />
        )}

        {/* COMING SOON */}
        {upcomingMovies && upcomingMovies.length > 0 && (
          <ContentRow
            title="Coming Soon"
            items={upcomingMovies}
            icon={Watch}
            viewAllHref="/coming-soon"
            isLoading={upcomingLoading}
          />
        )}

        {/* HIDDEN GEMS */}
        {hiddenGems.length > 0 && (
          <ContentRow
            title="Hidden Gems"
            items={hiddenGems}
            icon={Star}
            viewAllHref="/discover"
          />
        )}



        {/* YOUR GENRES */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="px-4 lg:px-8"
        >
          <div className="max-w-[1600px] mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <Film className="w-5 h-5 text-accent" />
              <h2 className="text-xl lg:text-2xl font-bold">Browse by Genre</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {genreLabels.map((genre) => (
                <Link
                  key={genre.id}
                  href={`/discover?genre=${genre.id}`}
                  className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-accent/30 text-sm text-white/60 hover:text-white transition-all"
                >
                  {genre.name}
                </Link>
              ))}
              <Link
                href="/discover"
                className="px-5 py-2.5 rounded-xl bg-accent/10 hover:bg-accent/20 border border-accent/20 text-sm text-accent hover:text-accent-light transition-all flex items-center gap-1"
              >
                All Genres <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* FEATURED STUDIOS */}
        {home?.featuredStudios && home.featuredStudios.length > 0 && (
          <StudioRow studios={home.featuredStudios} />
        )}

        {/* RECOMMENDED */}
        {(home?.popularMovies || nowPlaying || []).length > 0 && (
          <ContentRow
            title="Recommended For You"
            items={home?.popularMovies || nowPlaying || []}
            icon={Sparkles}
            viewAllHref="/recommendations"
          />
        )}
      </div>
    </div>
  );
}
