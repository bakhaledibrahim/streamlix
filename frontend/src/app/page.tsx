"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import {
  homeApi,
  moviesApi,
  tvApi,
  favoritesApi,
  watchlistApi,
  historyApi,
  recommendationsApi,
  peopleApi,
} from "@/services/endpoints";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { HeroSkeleton, MovieCardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { GlassCard } from "@/components/ui/GlassCard";
import { BentoGrid } from "@/components/ui/BentoGrid";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { useAuthStore } from "@/store/authStore";
import { cn, getImageUrl, getBackdropUrl, getProfileUrl, formatRating, getYear, formatRuntime, truncate } from "@/lib/utils";
import {
  Play,
  Info,
  Bookmark,
  Heart,
  Share2,
  ChevronDown,
  TrendingUp,
  Flame,
  Star,
  Clock,
  Film,
  Tv,
  Sparkles,
  Award,
  Eye,
  Calendar,
  ChevronRight,
  Zap,
  Trophy,
  Users,
  Newspaper,
  Shield,
  Rocket,
  Wand2,
  PlayCircle,
  Watch,
  Plus,
  Check,
  ChevronLeft,
  User,
} from "lucide-react";
import type { MediaItem, HistoryEntry, PersonDetails } from "@/types/api";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function historyToMediaItem(entry: HistoryEntry): MediaItem {
  return {
    id: entry.mediaId,
    title: entry.mediaTitle ?? undefined,
    name: entry.mediaTitle ?? undefined,
    posterPath: entry.mediaPoster,
    backdropPath: null,
    overview: "",
    voteAverage: 0,
    voteCount: 0,
    popularity: 0,
    mediaType: entry.mediaType,
  };
}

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

const trendingSearches = ["Dune", "Arcane", "The Batman", "Interstellar", "Stranger Things", "Squid Game"];

export default function HomePage() {
  const { user, isAuthenticated } = useAuthStore();
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroReady, setHeroReady] = useState(false);
  const [playingTrailer, setPlayingTrailer] = useState(false);
  const [trendingTab, setTrendingTab] = useState<"day" | "week">("day");
  const [topRatedTab, setTopRatedTab] = useState<"movies" | "tv">("movies");
  const heroTimerRef = useRef<NodeJS.Timeout | null>(null);
  const preloaderRef = useRef<HTMLImageElement | null>(null);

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

  const { data: trendingTv, isLoading: trendingTvLoading } = useQuery({
    queryKey: ["tv", "trending", "week"],
    queryFn: () => tvApi.getTrending("week"),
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

  const { data: popularPeople } = useQuery({
    queryKey: ["people", "popular"],
    queryFn: () => peopleApi.getPopular(),
    select: (res: any) => (res.data.data?.results || []).slice(0, 15),
  });

  const { data: favorites } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoritesApi.getAll(),
    select: (res) => res.data.data,
    enabled: isAuthenticated,
  });

  const { data: watchlist } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => watchlistApi.getAll(),
    select: (res) => res.data.data,
    enabled: isAuthenticated,
  });

  const { data: history } = useQuery({
    queryKey: ["history"],
    queryFn: () => historyApi.getAll(),
    select: (res) => res.data.data,
    enabled: isAuthenticated,
  });

  const { data: recommendations } = useQuery({
    queryKey: ["recommendations"],
    queryFn: () => recommendationsApi.getAll(),
    select: (res: any) => res?.data?.data || [],
    enabled: isAuthenticated,
  });

  const featured = useMemo(() => {
    const items = home?.trendingMovies || trendingMovies || [];
    return items.slice(0, 5);
  }, [home?.trendingMovies, trendingMovies]);

  const preloadNextHero = useCallback((nextIdx: number) => {
    const nextItem = featured[nextIdx];
    if (!nextItem?.backdropPath) return;
    const img = new Image();
    img.onload = () => setHeroReady(true);
    img.onerror = () => setHeroReady(true);
    img.src = getBackdropUrl(nextItem.backdropPath);
    preloaderRef.current = img;
  }, [featured]);

  useEffect(() => {
    if (featured.length === 0) return;
    setHeroReady(false);
    preloadNextHero(heroIndex);
  }, [heroIndex, featured.length, preloadNextHero]);

  useEffect(() => {
    if (featured.length === 0) return;
    heroTimerRef.current = setInterval(() => {
      const nextIdx = (heroIndex + 1) % featured.length;
      setHeroReady(false);
      preloadNextHero(nextIdx);
      setHeroIndex(nextIdx);
      setPlayingTrailer(false);
    }, 8000);
    return () => {
      if (heroTimerRef.current) clearInterval(heroTimerRef.current);
    };
  }, [featured.length, heroIndex, preloadNextHero]);

  const continueWatching = useMemo(() => {
    if (!history) return [];
    return history
      .filter((entry) => !entry.completed)
      .filter(
        (entry, index, self) =>
          index === self.findIndex((e) => e.mediaId === entry.mediaId && e.mediaType === entry.mediaType)
      )
      .slice(0, 20)
      .map(historyToMediaItem);
  }, [history]);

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

  const greeting = getGreeting();

  const currentHero = featured[heroIndex];

  const handlePrev = useCallback(() => {
    setHeroIndex((prev) => (prev - 1 + featured.length) % featured.length);
    setPlayingTrailer(false);
  }, [featured.length]);

  const handleNext = useCallback(() => {
    setHeroIndex((prev) => (prev + 1) % featured.length);
    setPlayingTrailer(false);
  }, [featured.length]);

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
          <AnimatePresence mode="wait">
            <motion.div
              key={currentHero.id}
              initial={{ opacity: 0 }}
              animate={heroReady ? { opacity: 1 } : { opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="absolute inset-0"
            >
              <motion.div
                initial={{ scale: 1.15 }}
                animate={heroReady ? { scale: 1 } : { scale: 1.15 }}
                exit={{ scale: 1.05 }}
                transition={{ duration: 8, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  src={getBackdropUrl(currentHero.backdropPath)}
                  alt={currentHero.title || currentHero.name || ""}
                  fill
                  priority
                  unoptimized
                  className="object-cover"
                  onLoad={() => setHeroReady(true)}
                  onError={(e) => {
                    setHeroReady(true);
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
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentHero.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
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
        {/* Greeting + Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="px-4 lg:px-8"
        >
          <div className="max-w-[1600px] mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl lg:text-3xl font-bold">
                  {greeting}{isAuthenticated && user?.username ? `, ${user.username}` : ""}
                </h1>
                <p className="text-sm text-white/40">
                  {isAuthenticated ? "Here&apos;s what we picked for you today" : "Sign in to get personalized recommendations"}
                </p>
              </div>
            </div>

            <BentoGrid cols={4}>
              {isAuthenticated ? (
                <>
                  <GlassCard className="stat-card">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-accent/10 text-accent"><Eye className="w-4 h-4" /></div>
                      <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Continue Watching</span>
                    </div>
                    <p className="text-3xl font-bold mb-1">{history?.filter((e) => !e.completed).length || 0}</p>
                    <p className="text-xs text-white/40">{history?.filter((e) => !e.completed).length ? "Resume where you left off" : "No items in progress"}</p>
                  </GlassCard>
                  <GlassCard className="stat-card">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-primary/10 text-primary"><Bookmark className="w-4 h-4" /></div>
                      <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Watchlist</span>
                    </div>
                    <p className="text-3xl font-bold mb-1">{watchlist?.length || 0}</p>
                    <p className="text-xs text-white/40">{watchlist?.length ? "Items saved for later" : "Save content to watch later"}</p>
                  </GlassCard>
                  <GlassCard className="stat-card">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400"><Heart className="w-4 h-4" /></div>
                      <span className="text-xs font-medium text-white/40 uppercase tracking-wider">Favorites</span>
                    </div>
                    <p className="text-3xl font-bold mb-1">{favorites?.length || 0}</p>
                    <p className="text-xs text-white/40">{favorites?.length ? "Your favorite picks" : "Add favorites to see them here"}</p>
                  </GlassCard>
                  <Link href="/recommendations" className="block">
                    <GlassCard className="stat-card cursor-pointer group">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400"><Sparkles className="w-4 h-4" /></div>
                        <span className="text-xs font-medium text-white/40 uppercase tracking-wider">AI Recommendations</span>
                      </div>
                      <p className="text-3xl font-bold mb-1 group-hover:text-primary transition-colors">{Array.isArray(recommendations) ? recommendations.length : 0}</p>
                      <p className="text-xs text-white/40 flex items-center gap-1">Powered by AI <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" /></p>
                    </GlassCard>
                  </Link>
                </>
              ) : (
                <GlassCard className="stat-card col-span-full sm:col-span-2 lg:col-span-4 flex flex-row items-center justify-between p-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Sign In for Personalized Experience</h3>
                    <p className="text-sm text-white/40">Track your watchlist, get AI recommendations, and more</p>
                  </div>
                  <Link href="/auth/login" className="btn-accent shrink-0">Sign In</Link>
                </GlassCard>
              )}
            </BentoGrid>
          </div>
        </motion.div>

        {/* CONTINUE WATCHING */}
        {isAuthenticated && continueWatching.length > 0 && (
          <ContentRow title="Continue Watching" items={continueWatching} icon={Clock} viewAllHref="/continue-watching" />
        )}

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

        {/* POPULAR ACTORS */}
        {popularPeople && popularPeople.length > 0 && (
          <section className="px-4 lg:px-8">
            <div className="max-w-[1600px] mx-auto">
              <div className="flex items-center justify-between mb-6">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-3"
                >
                  <Users className="w-5 h-5 text-primary-light" />
                  <h2 className="text-xl lg:text-2xl font-bold">Popular Actors</h2>
                </motion.div>
                <Link href="/people" className="text-sm text-white/40 hover:text-primary-light transition-colors flex items-center gap-1">
                  View All <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
              <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
                {popularPeople.map((person: PersonDetails, i: number) => (
                  <Link
                    key={person.id}
                    href={`/person/${person.id}`}
                    className="flex-shrink-0 w-28 text-center group"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.03 }}
                    >
                      <div className="w-24 h-24 mx-auto rounded-full overflow-hidden bg-surface ring-2 ring-white/5 group-hover:ring-primary/50 transition-all mb-3 shadow-lg shadow-black/20 group-hover:shadow-primary/20">
                        {person.profilePath ? (
                          <Image
                            src={getProfileUrl(person.profilePath)}
                            alt={person.name}
                            width={96}
                            height={96}
                            unoptimized
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/20 text-3xl">
                            <User className="w-10 h-10" />
                          </div>
                        )}
                      </div>
                      <p className="text-sm font-medium text-white/70 group-hover:text-white transition-colors truncate">
                        {person.name}
                      </p>
                      <p className="text-xs text-white/40 truncate">{person.knownForDepartment}</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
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
