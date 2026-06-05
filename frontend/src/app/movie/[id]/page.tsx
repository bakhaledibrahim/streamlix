"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useRef } from "react";
import {
  Play, Clapperboard, Bookmark, BookmarkCheck, Heart, Share2,
  Star, ChevronLeft, ChevronRight, X, Plus, Check, ExternalLink,
  MessageSquare, Maximize2, Film, Image as ImageIcon, Clock,
  Calendar, DollarSign, Globe, Languages, Building2, Tags,
  TrendingUp, Users, Quote, ChevronDown, ChevronUp, Award,
  Info, Sparkles, Monitor, Tv, BookOpen, Bell,
} from "lucide-react";
import {
  moviesApi, favoritesApi, watchlistApi, ratingsApi, reviewsApi,
} from "@/services/endpoints";
import {
  getImageUrl, getBackdropUrl, getLogoUrl, formatRating, formatRuntime,
  formatDate, formatCurrency, getYear, cn,
} from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/Badge";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { CastCarousel } from "@/components/features/details/CastCarousel";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import type {
  MovieDetails, CastMember, CrewMember, Video, Review, MediaItem,
  Genre, ProductionCompany,
} from "@/types/api";

import toast from "react-hot-toast";

const VIDEO_ORDER: Record<string, number> = {
  Trailer: 0, Teaser: 1, "Behind the Scenes": 2, Featurette: 3, Clip: 4,
};

function sortVideos(videos: Video[]): Video[] {
  return [...videos].sort((a, b) => {
    const aOrder = VIDEO_ORDER[a.type] ?? 99;
    const bOrder = VIDEO_ORDER[b.type] ?? 99;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });
}

function groupCrewByDepartment(crew: CrewMember[]): Record<string, CrewMember[]> {
  const groups: Record<string, CrewMember[]> = {};
  for (const member of crew) {
    if (!groups[member.department]) groups[member.department] = [];
    groups[member.department].push(member);
  }
  return groups;
}

function getDirector(crew: CrewMember[]): CrewMember | undefined {
  return crew.find((m) => m.job === "Director");
}

function getWriters(crew: CrewMember[]): CrewMember[] {
  return crew.filter((m) => m.job === "Screenplay" || m.job === "Writer" || m.job === "Story");
}

const DEPARTMENT_ORDER = [
  "Directing", "Writing", "Production", "Cinematography",
  "Sound", "Editing", "Art", "Costume & Make-Up", "Visual Effects",
  "Lighting", "Camera",
];

export default function MovieDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuthStore();

  const [activeTab, setActiveTab] = useState("overview");
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [expandedReviews, setExpandedReviews] = useState<Set<number>>(new Set());
  const [reviewText, setReviewText] = useState("");
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [reviewSort, setReviewSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mediaTab, setMediaTab] = useState<"videos" | "images">("videos");
  const [showSidebar, setShowSidebar] = useState(false);

  const { data: movie, isLoading, isError } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => moviesApi.getDetails(id),
    select: (res) => res.data.data as MovieDetails,
  });

  const { data: credits } = useQuery({
    queryKey: ["movie", id, "credits"],
    queryFn: () => moviesApi.getCredits(id),
    select: (res) => {
      const raw = res.data.data as Record<string, any>;
      const flatCrew: CrewMember[] = [];
      if (raw?.crew) {
        for (const deptMembers of Object.values(raw.crew) as any[][]) {
          for (const member of deptMembers) {
            flatCrew.push(member);
          }
        }
      }
      return { cast: (raw?.cast ?? []) as CastMember[], crew: flatCrew };
    },
  });

  const { data: videos } = useQuery({
    queryKey: ["movie", id, "videos"],
    queryFn: () => moviesApi.getVideos(id),
    select: (res) => res.data.data?.results as Video[] | undefined,
  });

  const { data: recommendations } = useQuery({
    queryKey: ["movie", id, "recommendations"],
    queryFn: () => moviesApi.getRecommendations(id),
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const { data: similar } = useQuery({
    queryKey: ["movie", id, "similar"],
    queryFn: () => moviesApi.getSimilar(id),
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const { data: reviews } = useQuery({
    queryKey: ["movie", id, "reviews"],
    queryFn: () => moviesApi.getReviews(id),
    select: (res) => res.data.data?.results as Review[] | undefined,
  });

  const { data: keywords } = useQuery({
    queryKey: ["movie", id, "keywords"],
    queryFn: () => moviesApi.getKeywords(id),
    select: (res) => res.data.data as { keywords?: { id: number; name: string }[] },
  });

  const { data: watchProviders } = useQuery({
    queryKey: ["movie", id, "watchProviders"],
    queryFn: () => moviesApi.getWatchProviders(id),
    select: (res) => res.data.data as {
      results?: Record<string, {
        flatrate?: { providerId: number; providerName: string; logoPath: string }[];
        rent?: { providerId: number; providerName: string; logoPath: string }[];
        buy?: { providerId: number; providerName: string; logoPath: string }[];
        ads?: { providerId: number; providerName: string; logoPath: string }[];
      }>;
    },
  });

  const { data: externalIds } = useQuery({
    queryKey: ["movie", id, "externalIds"],
    queryFn: () => moviesApi.getExternalIds(id),
    select: (res) => res.data.data as {
      imdbId?: string; facebookId?: string; instagramId?: string;
      twitterId?: string; tiktokId?: string; wikidataId?: string;
    } | undefined,
  });

  const { data: images } = useQuery({
    queryKey: ["movie", id, "images"],
    queryFn: () => moviesApi.getImages(id),
    select: (res) => res.data.data as {
      backdrops?: { filePath: string; width: number; height: number }[];
      posters?: { filePath: string; width: number; height: number }[];
    },
  });

  const { data: releaseDates } = useQuery({
    queryKey: ["movie", id, "releaseDates"],
    queryFn: () => moviesApi.getReleaseDates(id),
    select: (res) => res.data.data as {
      results?: { iso31661: string; releaseDates: { certification: string }[] }[];
    },
  });

  const { data: userFavorites } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoritesApi.getAll(),
    select: (res) => res.data.data,
    enabled: isAuthenticated,
  });

  const { data: userWatchlist } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => watchlistApi.getAll(),
    select: (res) => res.data.data,
    enabled: isAuthenticated,
  });

  const isFavorite = userFavorites?.some((f) => f.mediaId === id) ?? false;
  const isInWatchlist = userWatchlist?.some((w) => w.mediaId === id) ?? false;

  const certification = useMemo(() => {
    const us = releaseDates?.results?.find((r) => r.iso31661 === "US");
    return us?.releaseDates?.[0]?.certification || null;
  }, [releaseDates]);

  const allImages = useMemo(() => {
    const result: { filePath: string; type: "backdrop" | "poster" }[] = [];
    if (images?.backdrops) {
      for (const b of images.backdrops) result.push({ filePath: b.filePath, type: "backdrop" });
    }
    if (images?.posters) {
      for (const p of images.posters) result.push({ filePath: p.filePath, type: "poster" });
    }
    return result;
  }, [images]);

  const addFavoriteMutation = useMutation({
    mutationFn: () => isFavorite ? favoritesApi.removeMovie(id) : favoritesApi.addMovie(id, movie?.title ?? "", movie?.posterPath ?? undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success(isFavorite ? "Removed from favorites" : "Added to favorites");
    },
  });

  const addWatchlistMutation = useMutation({
    mutationFn: () => isInWatchlist ? watchlistApi.removeMovie(id) : watchlistApi.addMovie(id, movie?.title ?? "", movie?.posterPath ?? undefined),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["watchlist"] });
      toast.success(isInWatchlist ? "Removed from watchlist" : "Added to watchlist");
    },
  });

  const rateMutation = useMutation({
    mutationFn: (rating: number) => ratingsApi.addOrUpdate({ mediaType: "movie", mediaId: id, rating }),
    onSuccess: () => { setIsRatingOpen(false); setUserRating(0); toast.success("Rating saved"); },
  });

  const reviewMutation = useMutation({
    mutationFn: () => reviewsApi.create({ mediaType: "movie", mediaId: id, content: reviewText, rating: userRating }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movie", id, "reviews"] });
      setIsWritingReview(false); setReviewText(""); setUserRating(0);
      toast.success("Review submitted");
    },
    onError: () => toast.error("Failed to submit review"),
  });

  const trailer = useMemo(() => {
    if (!videos) return null;
    return videos.find((v) => v.type === "Trailer" && v.site === "YouTube")
      || videos.find((v) => v.site === "YouTube");
  }, [videos]);

  const sortedVideos = useMemo(() => {
    if (!videos) return [];
    return sortVideos(videos);
  }, [videos]);

  const crewByDepartment = useMemo(() => {
    if (!credits?.crew) return {};
    return groupCrewByDepartment(credits.crew);
  }, [credits]);

  const sortedDepartments = useMemo(() => {
    return Object.entries(crewByDepartment).sort(([a], [b]) => {
      const aIdx = DEPARTMENT_ORDER.indexOf(a);
      const bIdx = DEPARTMENT_ORDER.indexOf(b);
      if (aIdx === -1 && bIdx === -1) return a.localeCompare(b);
      if (aIdx === -1) return 1;
      if (bIdx === -1) return -1;
      return aIdx - bIdx;
    });
  }, [crewByDepartment]);

  const sortedReviews = useMemo(() => {
    if (!reviews) return [];
    const copy = [...reviews];
    if (reviewSort === "newest") return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (reviewSort === "highest") return copy.sort((a, b) => b.rating - a.rating);
    return copy.sort((a, b) => a.rating - b.rating);
  }, [reviews, reviewSort]);

  const director = credits?.crew ? getDirector(credits.crew) : undefined;
  const writers = credits?.crew ? getWriters(credits.crew) : undefined;

  const ratingDistribution = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of reviews) {
      const key = Math.ceil(r.rating) as keyof typeof dist;
      if (key in dist) dist[key]++;
    }
    return Object.entries(dist).map(([stars, count]) => ({ stars: Number(stars), count, percentage: (count / reviews.length) * 100 }));
  }, [reviews]);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "cast", label: "Cast" },
    { id: "crew", label: "Crew" },
    { id: "media", label: "Media" },
    { id: "reviews", label: "Reviews" },
    { id: "watchProviders", label: "Where to Watch" },
    { id: "similar", label: "Similar" },
  ];

  if (isLoading) return <DetailSkeleton />;

  if (isError || !movie) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-6">
          <Film className="w-20 h-20 text-white/10 mx-auto" />
          <h1 className="text-4xl font-bold text-white/40">Movie not found</h1>
          <p className="text-white/30 text-lg">This movie could not be loaded or does not exist.</p>
          <Link href="/movies" className="btn-primary inline-flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" />
            Browse Movies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <TrailerModal isOpen={isTrailerOpen} onClose={() => setIsTrailerOpen(false)} videoKey={trailer?.key || null} />

      <Lightbox images={allImages} currentIndex={lightboxIndex} onClose={() => setLightboxIndex(null)} onNavigate={setLightboxIndex} />

      <section className="relative min-h-[60vh] md:min-h-[80vh] lg:min-h-[90vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={getBackdropUrl(movie.backdropPath)}
            alt={movie.title}
            fill
            priority
            className="object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0F]/90 via-transparent to-[#0B0B0F]/30" />
        </div>

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 lg:px-8 pt-20 sm:pt-28 md:pt-32 lg:pt-40 pb-8">
          <div className="flex flex-col md:flex-row items-start gap-5 md:gap-8 lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-row md:flex-col gap-4 md:gap-0 w-full md:w-auto items-start"
            >
              <div className="relative aspect-[2/3] w-[100px] sm:w-[140px] md:w-[200px] lg:w-[280px] flex-shrink-0 -mt-12 sm:-mt-14 md:-mt-20 lg:-mt-28 rounded-xl md:rounded-2xl overflow-hidden shadow-xl shadow-purple-900/30 ring-1 ring-white/10">
                <Image
                  src={getImageUrl(movie.posterPath, "w500")}
                  alt={movie.title}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
              <div className="flex md:hidden flex-1 min-w-0 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <RatingCircle rating={movie.voteAverage} size="sm" />
                  <span className="text-white/60 text-xs">{formatRating(movie.voteAverage)}</span>
                  <span className="text-white/30 text-xs">|</span>
                  <span className="text-white/50 text-xs">{getYear(movie.releaseDate)}</span>
                  <span className="text-white/30 text-xs">|</span>
                  <span className="text-white/50 text-xs">{formatRuntime(movie.runtime)}</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex-1 min-w-0 space-y-4 md:space-y-5"
            >
              <div className="space-y-1.5 md:space-y-2">
                <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-white leading-tight">
                    {movie.title}
                  </h1>
                  {certification && (
                    <Badge variant="outline" className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5">{certification}</Badge>
                  )}
                </div>
                {movie.tagline && (
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/50 italic leading-relaxed">
                    &ldquo;{movie.tagline}&rdquo;
                  </p>
                )}
              </div>

              <div className="hidden md:flex flex-wrap items-center gap-3">
                <RatingCircle rating={movie.voteAverage} size="lg" />
                <span className="text-white/60 text-sm">
                  {formatRating(movie.voteAverage)} / 10
                </span>
                <span className="text-white/30">|</span>
                <span className="text-white/50 text-sm">{movie.voteCount.toLocaleString()} votes</span>
              </div>

              <div className="hidden md:flex flex-wrap items-center gap-3 text-xs md:text-sm">
                <span className="flex items-center gap-1 md:gap-1.5 text-white/60">
                  <Calendar className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                  {getYear(movie.releaseDate)}
                </span>
                <span className="flex items-center gap-1 md:gap-1.5 text-white/60">
                  <Clock className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                  {formatRuntime(movie.runtime)}
                </span>
                {movie.productionCountries?.length > 0 && (
                  <span className="hidden sm:flex items-center gap-1 md:gap-1.5 text-white/60">
                    <Globe className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                    {movie.productionCountries.map((c) => c.name).join(", ")}
                  </span>
                )}
                {movie.spokenLanguages?.length > 0 && (
                  <span className="hidden sm:flex items-center gap-1 md:gap-1.5 text-white/60">
                    <Languages className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                    {movie.spokenLanguages.map((l) => l.englishName).join(", ")}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 md:gap-2">
                {movie.genres?.slice(0, 4).map((genre: Genre) => (
                  <Link key={genre.id} href={`/movies?genre=${genre.id}`}>
                    <Badge variant="primary" className="text-[10px] md:text-xs px-2 md:px-3 py-0.5 md:py-1">{genre.name}</Badge>
                  </Link>
                ))}
                {movie.genres && movie.genres.length > 4 && (
                  <Badge variant="outline" className="text-[10px] md:text-xs px-2 py-0.5 md:py-1">+{movie.genres.length - 4}</Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 md:gap-2 pt-1 md:pt-2">
                <Link
                  href="#watch"
                  className="inline-flex items-center gap-1.5 md:gap-2 bg-accent hover:bg-accent-light text-white px-4 md:px-6 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/25"
                >
                  <Play className="w-3.5 md:w-5 h-3.5 md:h-5 fill-current" />
                  Watch Now
                </Link>
                {trailer && (
                  <button
                    onClick={() => setIsTrailerOpen(true)}
                    className="inline-flex items-center gap-1.5 md:gap-2 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white px-3 md:px-5 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-medium transition-all"
                  >
                    <Clapperboard className="w-3.5 md:w-5 h-3.5 md:h-5" />
                    <span className="hidden sm:inline">Trailer</span>
                  </button>
                )}
                {isAuthenticated && (
                  <>
                    <button
                      onClick={() => addWatchlistMutation.mutate()}
                      className={cn("p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all", isInWatchlist && "text-accent")}
                      aria-label={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
                    >
                      {isInWatchlist ? <BookmarkCheck className="w-4 md:w-5 h-4 md:h-5" /> : <Bookmark className="w-4 md:w-5 h-4 md:h-5" />}
                    </button>
                    <button
                      onClick={() => addFavoriteMutation.mutate()}
                      className={cn("p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all", isFavorite && "text-red-500")}
                      aria-label={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                    >
                      <Heart className={cn("w-4 md:w-5 h-4 md:h-5", isFavorite && "fill-current")} />
                    </button>
                    <button
                      onClick={() => setIsRatingOpen(!isRatingOpen)}
                      className={cn("p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all", userRating > 0 && "text-yellow-400")}
                      aria-label="Rate this movie"
                    >
                      <Star className={cn("w-4 md:w-5 h-4 md:h-5", userRating > 0 && "fill-current")} />
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title: movie.title, url: window.location.href });
                    } else {
                      navigator.clipboard.writeText(window.location.href);
                      toast.success("Link copied");
                    }
                  }}
                  className="p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all"
                  aria-label="Share"
                >
                  <Share2 className="w-4 md:w-5 h-4 md:h-5" />
                </button>
              </div>

              {isRatingOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-strong rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-2 md:gap-3"
                >
                  <span className="text-xs md:text-sm text-white/60">Rate:</span>
                  <div className="flex gap-0.5 md:gap-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                      <button
                        key={r}
                        onClick={() => rateMutation.mutate(r)}
                        onMouseEnter={() => setHoverRating(r)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="transition-all hover:scale-110"
                      >
                        <Star
                          className={cn("w-5 md:w-6 h-5 md:h-6 transition-colors", (hoverRating || 0) >= r ? "text-yellow-400 fill-yellow-400" : "text-white/20")}
                        />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      <section className="w-full max-w-[1600px] mx-auto px-4 lg:px-8 -mt-6 relative z-20 overflow-x-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
          <div className="min-w-0">
            <Tabs value={activeTab} onValueChange={setActiveTab} scrollable className="mb-8">
              <TabsList scrollable>
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {activeTab === "overview" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <div className="glass-strong rounded-2xl p-6 lg:p-8">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Quote className="w-5 h-5 text-accent" />
                    Plot Summary
                  </h2>
                  <p className="text-white/70 leading-relaxed text-lg">{movie.overview}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {director && (
                    <Link href={`/person/${director.id}`} className="glass rounded-xl p-4 hover:bg-white/5 transition-colors">
                      <span className="text-xs text-white/40 uppercase tracking-wider">Director</span>
                      <div className="flex items-center gap-3 mt-2">
                        {director.profilePath ? (
                          <Image
                            src={getImageUrl(director.profilePath, "w185")}
                            alt={director.name}
                            width={40} height={40}
                            className="rounded-full object-cover w-10 h-10 ring-2 ring-white/10"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold">
                            {director.name[0]}
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium">{director.name}</p>
                          <p className="text-xs text-white/40">{director.job}</p>
                        </div>
                      </div>
                    </Link>
                  )}
                  {writers && writers.length > 0 && (
                    <div className="glass rounded-xl p-4">
                      <span className="text-xs text-white/40 uppercase tracking-wider">Writers</span>
                      <div className="space-y-2 mt-2">
                        {writers.slice(0, 3).map((w) => (
                          <Link key={w.id} href={`/person/${w.id}`} className="flex items-center gap-2 hover:text-accent transition-colors">
                            <p className="text-sm">{w.name}</p>
                            <span className="text-xs text-white/30">({w.job})</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                  {movie.budget > 0 && (
                    <div className="glass rounded-xl p-4">
                      <span className="text-xs text-white/40 uppercase tracking-wider">Budget</span>
                      <p className="text-lg font-semibold mt-1 text-gradient-primary">
                        {formatCurrency(movie.budget)}
                      </p>
                    </div>
                  )}
                  {movie.revenue > 0 && (
                    <div className="glass rounded-xl p-4">
                      <span className="text-xs text-white/40 uppercase tracking-wider">Revenue</span>
                      <p className="text-lg font-semibold mt-1 text-gradient-accent">
                        {formatCurrency(movie.revenue)}
                      </p>
                    </div>
                  )}
                  <div className="glass rounded-xl p-4">
                    <span className="text-xs text-white/40 uppercase tracking-wider">Language</span>
                    <p className="text-sm font-medium mt-1">{movie.spokenLanguages?.map((l) => l.englishName).join(", ") || movie.originalLanguage.toUpperCase()}</p>
                  </div>
                  <div className="glass rounded-xl p-4">
                    <span className="text-xs text-white/40 uppercase tracking-wider">Country</span>
                    <p className="text-sm font-medium mt-1">{movie.productionCountries?.map((c) => c.name).join(", ") || "N/A"}</p>
                  </div>
                </div>

                {credits?.cast && credits.cast.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <CastCarousel cast={credits.cast.slice(0, 10)} title="Top Cast" />
                    <div className="mt-4 text-center">
                      <button onClick={() => setActiveTab("cast")} className="text-sm text-accent hover:text-accent-light transition-colors flex items-center gap-1 justify-center">
                        Full Cast & Crew <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="glass rounded-xl p-4">
                    <span className="text-xs text-white/40 uppercase tracking-wider">Status</span>
                    <Badge variant={movie.status === "Released" ? "accent" : "outline"} className="mt-2">{movie.status}</Badge>
                  </div>
                  <div className="glass rounded-xl p-4">
                    <span className="text-xs text-white/40 uppercase tracking-wider">Original Language</span>
                    <p className="text-sm font-medium mt-2 uppercase">{movie.originalLanguage}</p>
                  </div>
                </div>

                {movie.productionCompanies?.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      Production Companies
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      {movie.productionCompanies.map((company: ProductionCompany) => (
                        <div key={company.id} className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2">
                          {company.logoPath && (
                            <Image
                              src={getLogoUrl(company.logoPath)}
                              alt={company.name}
                              width={24} height={24}
                              className="object-contain"
                            />
                          )}
                          <span className="text-sm">{company.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {keywords?.keywords && keywords.keywords.length > 0 && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4 flex items-center gap-2">
                      <Tags className="w-4 h-4" />
                      Keywords
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {keywords.keywords.map((kw) => (
                        <Link key={kw.id} href={`/movies?keyword=${kw.id}`} className="chip">
                          {kw.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {movie.homepage && (
                  <div className="glass-strong rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">External Links</h3>
                    <div className="flex flex-wrap gap-3">
                      {movie.homepage && (
                        <a href={movie.homepage} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-white/60 hover:text-accent transition-colors">
                          <Globe className="w-4 h-4" /> Official Website <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {externalIds?.imdbId && (
                        <a href={`https://www.imdb.com/title/${externalIds.imdbId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-yellow-400/70 hover:text-yellow-400 transition-colors">
                          IMDb <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {externalIds?.facebookId && (
                        <a href={`https://www.facebook.com/${externalIds.facebookId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-400/70 hover:text-blue-400 transition-colors">
                          Facebook <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {externalIds?.instagramId && (
                        <a href={`https://www.instagram.com/${externalIds.instagramId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-pink-400/70 hover:text-pink-400 transition-colors">
                          Instagram <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {externalIds?.twitterId && (
                        <a href={`https://x.com/${externalIds.twitterId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-sky-400/70 hover:text-sky-400 transition-colors">
                          X (Twitter) <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {externalIds?.tiktokId && (
                        <a href={`https://www.tiktok.com/@${externalIds.tiktokId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                          TikTok <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {externalIds?.wikidataId && (
                        <a href={`https://www.wikidata.org/wiki/${externalIds.wikidataId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                          Wikipedia <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "cast" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {credits?.cast && credits.cast.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                    {credits.cast.map((member: CastMember, i: number) => (
                      <motion.div
                        key={member.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <Link
                          href={`/person/${member.id}`}
                          className="glass rounded-xl p-4 text-center hover:bg-white/5 transition-all duration-300 block group"
                        >
                          <div className="w-20 h-20 mx-auto rounded-full overflow-hidden mb-3 ring-2 ring-white/5 group-hover:ring-accent/50 transition-all duration-300">
                            {member.profilePath ? (
                              <Image
                                src={getImageUrl(member.profilePath, "w185")}
                                alt={member.name}
                                width={80} height={80}
                                className="w-full h-full object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-white/20 bg-gradient-to-br from-primary/20 to-accent/20">
                                {member.name[0]}
                              </div>
                            )}
                          </div>
                          <p className="text-sm font-medium truncate">{member.name}</p>
                          <p className="text-xs text-white/40 truncate">{member.character}</p>
                        </Link>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="glass rounded-2xl p-12 text-center">
                    <Users className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">No cast information available.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "crew" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                {sortedDepartments.length > 0 ? (
                  sortedDepartments.map(([department, members]) => (
                    <div key={department}>
                      <h3 className="text-lg font-semibold mb-4 text-gradient-primary">{department}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                        {members.map((member: CrewMember) => (
                          <Link
                            key={`${member.id}-${member.job}`}
                            href={`/person/${member.id}`}
                            className="glass rounded-xl p-3 flex items-center gap-3 hover:bg-white/5 transition-all duration-300 group"
                          >
                            <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 ring-2 ring-white/5 group-hover:ring-accent/30 transition-all">
                              {member.profilePath ? (
                                <Image
                                  src={getImageUrl(member.profilePath, "w185")}
                                  alt={member.name}
                                  width={40} height={40}
                                  className="w-full h-full object-cover"
                                  unoptimized
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-sm font-bold text-white/30 bg-gradient-to-br from-primary/20 to-accent/20">
                                  {member.name[0]}
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">{member.name}</p>
                              <p className="text-xs text-white/40 truncate">{member.job}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="glass rounded-2xl p-12 text-center">
                    <Users className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">No crew information available.</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "media" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="pill-nav">
                  <button
                    onClick={() => setMediaTab("videos")}
                    className={cn("pill-nav-item", mediaTab === "videos" && "pill-nav-item-active")}
                  >
                    <Clapperboard className="w-4 h-4" />
                    Videos
                  </button>
                  <button
                    onClick={() => setMediaTab("images")}
                    className={cn("pill-nav-item", mediaTab === "images" && "pill-nav-item-active")}
                  >
                    <ImageIcon className="w-4 h-4" />
                    Images
                  </button>
                </div>

                {mediaTab === "videos" && (
                  <>
                    {sortedVideos.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {sortedVideos.slice(0, 12).map((video) => (
                          <button
                            key={video.id}
                            onClick={() => {
                              if (video.site === "YouTube") {
                                window.open(`https://www.youtube.com/watch?v=${video.key}`, "_blank");
                              }
                            }}
                            className="glass rounded-xl overflow-hidden group text-left w-full"
                          >
                            <div className="relative aspect-video bg-surface">
                              {video.site === "YouTube" ? (
                                <Image
                                  src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                                  alt={video.name}
                                  fill
                                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                                  unoptimized
                                />
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center text-white/20">
                                  <Film className="w-12 h-12" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                <div className="w-14 h-14 rounded-full bg-accent/90 flex items-center justify-center transition-transform group-hover:scale-110">
                                  <Play className="w-6 h-6 fill-white ml-1" />
                                </div>
                              </div>
                              <Badge variant="primary" className="absolute bottom-2 left-2">{video.type}</Badge>
                            </div>
                            <div className="p-3">
                              <p className="text-sm font-medium truncate">{video.name}</p>
                              <p className="text-xs text-white/40">{video.official ? "Official" : "Unofficial"} &middot; {video.site}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="glass rounded-2xl p-12 text-center">
                        <Film className="w-12 h-12 text-white/10 mx-auto mb-4" />
                        <p className="text-white/40">No videos available.</p>
                      </div>
                    )}
                  </>
                )}

                {mediaTab === "images" && (
                  <>
                    {allImages.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {allImages.slice(0, 24).map((img, i) => (
                          <motion.button
                            key={`${img.type}-${i}`}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.03 }}
                            onClick={() => setLightboxIndex(i)}
                            className={cn(
                              "relative rounded-xl overflow-hidden group cursor-pointer",
                              img.type === "poster" ? "aspect-[2/3]" : "aspect-video"
                            )}
                          >
                            <Image
                              src={getImageUrl(img.filePath, img.type === "poster" ? "w342" : "w780")}
                              alt={`${img.type} ${i + 1}`}
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-500"
                              unoptimized
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                              <Maximize2 className="w-6 h-6 text-white" />
                            </div>
                            <Badge variant="outline" className="absolute bottom-2 left-2">
                              {img.type === "poster" ? "Poster" : "Backdrop"}
                            </Badge>
                          </motion.button>
                        ))}
                      </div>
                    ) : (
                      <div className="glass rounded-2xl p-12 text-center">
                        <ImageIcon className="w-12 h-12 text-white/10 mx-auto mb-4" />
                        <p className="text-white/40">No images available.</p>
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}

            {activeTab === "reviews" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                {isAuthenticated && (
                  <div className="glass-strong rounded-2xl p-6">
                    <button
                      onClick={() => setIsWritingReview(!isWritingReview)}
                      className="btn-primary flex items-center gap-2"
                    >
                      <MessageSquare className="w-4 h-4" />
                      Write a Review
                    </button>
                    {isWritingReview && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-4 space-y-3"
                      >
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((r) => (
                            <button
                              key={r}
                              onClick={() => setUserRating(r)}
                              className="transition-all hover:scale-110"
                            >
                              <Star
                                className={cn(
                                  "w-6 h-6",
                                  userRating >= r ? "text-yellow-400 fill-yellow-400" : "text-white/20"
                                )}
                              />
                            </button>
                          ))}
                        </div>
                        <textarea
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Share your thoughts about this movie..."
                          className="w-full h-32 glass rounded-xl p-4 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50"
                        />
                        <button
                          onClick={() => reviewMutation.mutate()}
                          disabled={!reviewText.trim() || !userRating || reviewMutation.isPending}
                          className="btn-accent px-6 py-2 rounded-xl text-sm disabled:opacity-50"
                        >
                          {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                        </button>
                      </motion.div>
                    )}
                  </div>
                )}

                {reviews && reviews.length > 0 && (
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-accent" />
                      Reviews ({reviews.length})
                    </h3>
                    <select
                      value={reviewSort}
                      onChange={(e) => setReviewSort(e.target.value as any)}
                      className="glass-select text-sm"
                    >
                      <option value="newest">Newest</option>
                      <option value="highest">Highest Rated</option>
                      <option value="lowest">Lowest Rated</option>
                    </select>
                  </div>
                )}

                {ratingDistribution.length > 0 && (
                  <div className="glass rounded-2xl p-5">
                    <h4 className="text-sm font-semibold text-white/60 mb-3">Rating Distribution</h4>
                    <div className="space-y-2">
                      {ratingDistribution.reverse().map((d) => (
                        <div key={d.stars} className="flex items-center gap-2 text-sm">
                          <span className="w-8 text-white/40 text-xs">{d.stars} ★</span>
                          <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${d.percentage}%` }}
                              transition={{ duration: 0.5 }}
                              className="h-full bg-yellow-400 rounded-full"
                            />
                          </div>
                          <span className="w-8 text-right text-xs text-white/40">{d.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sortedReviews.length > 0 ? (
                  <div className="space-y-4">
                    {sortedReviews.map((review: Review) => (
                      <ReviewCard
                        key={review.id}
                        review={review}
                        isExpanded={expandedReviews.has(review.id)}
                        onToggle={() => {
                          setExpandedReviews((prev) => {
                            const next = new Set(prev);
                            if (next.has(review.id)) next.delete(review.id);
                            else next.add(review.id);
                            return next;
                          });
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="glass rounded-2xl p-12 text-center">
                    <MessageSquare className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">No reviews yet. Be the first to review!</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "watchProviders" && (
              <WatchProvidersView data={watchProviders} />
            )}

            {activeTab === "similar" && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                {similar && similar.length > 0 ? (
                  <ContentRow title="" items={similar} />
                ) : (
                  <div className="glass rounded-2xl p-12 text-center">
                    <Film className="w-12 h-12 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">No similar movies found.</p>
                  </div>
                )}
              </motion.div>
            )}
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 min-w-0">
            <div className="lg:hidden">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="w-full glass-strong rounded-2xl p-4 flex items-center justify-between text-sm text-white/60 hover:text-white transition-colors"
              >
                <span className="font-semibold text-white/80">Movie Info</span>
                {showSidebar ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <AnimatePresence>
                {showSidebar && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="glass-strong rounded-2xl p-6 space-y-5 mt-2">
                      <MovieInfoContent movie={movie} keywords={keywords} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="hidden lg:block">
              <div className="glass-strong rounded-2xl p-6 space-y-5 sticky top-24">
                <MovieInfoContent movie={movie} keywords={keywords} />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

function ReviewCard({ review, isExpanded, onToggle }: { review: Review; isExpanded: boolean; onToggle: () => void }) {
  const isLong = review.content.length > 300;
  const displayContent = isExpanded || !isLong ? review.content : review.content.slice(0, 300) + "...";

  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center text-sm font-bold">
            {review.username[0].toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-medium">{review.username}</p>
            <p className="text-xs text-white/40">{formatDate(review.createdAt)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
          <span className="text-sm font-medium">{review.rating}</span>
        </div>
      </div>
      <p className="text-sm text-white/70 leading-relaxed whitespace-pre-line">{displayContent}</p>
      {isLong && (
        <button onClick={onToggle} className="flex items-center gap-1 text-xs text-accent hover:text-accent-light transition-colors">
          {isExpanded ? (
            <>Show less <ChevronUp className="w-3 h-3" /></>
          ) : (
            <>Read more <ChevronDown className="w-3 h-3" /></>
          )}
        </button>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-white/40 shrink-0">{label}</span>
      <span className="text-xs text-white/70 font-medium truncate text-right">{value}</span>
    </div>
  );
}

function MovieInfoContent({ movie, keywords }: { movie: MovieDetails; keywords: any }) {
  return (
    <>
      <div>
        <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Movie Info</h3>
        <div className="space-y-3">
          <InfoRow label="Status" value={movie.status} />
          <InfoRow label="Original Language" value={movie.originalLanguage.toUpperCase()} />
          {movie.budget > 0 && <InfoRow label="Budget" value={formatCurrency(movie.budget)} />}
          {movie.revenue > 0 && <InfoRow label="Revenue" value={formatCurrency(movie.revenue)} />}
          {movie.runtime > 0 && <InfoRow label="Runtime" value={formatRuntime(movie.runtime)} />}
          <InfoRow label="Release Date" value={formatDate(movie.releaseDate)} />
        </div>
      </div>

      {movie.productionCompanies?.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Production</h3>
          <div className="space-y-2">
            {movie.productionCompanies.slice(0, 4).map((company: ProductionCompany) => (
              <div key={company.id} className="flex items-center gap-2">
                {company.logoPath ? (
                  <Image src={getLogoUrl(company.logoPath)} alt={company.name} width={24} height={24} className="object-contain" />
                ) : (
                  <div className="w-6 h-6 rounded bg-white/10 flex items-center justify-center">
                    <Building2 className="w-3 h-3 text-white/40" />
                  </div>
                )}
                <span className="text-xs truncate">{company.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {keywords?.keywords && keywords.keywords.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Keywords</h3>
          <div className="flex flex-wrap gap-1.5">
            {keywords.keywords.slice(0, 12).map((kw: { id: number; name: string }) => (
              <Link key={kw.id} href={`/movies?keyword=${kw.id}`} className="chip">{kw.name}</Link>
            ))}
          </div>
        </div>
      )}

      <div className="stat-card p-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-white/40">Popularity</span>
          <TrendingUp className="w-3 h-3 text-accent shrink-0" />
        </div>
        <span className="text-lg font-bold text-gradient-accent truncate block">{Math.round(movie.popularity)}</span>
      </div>

      <div className="stat-card p-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-white/40">Votes</span>
          <Users className="w-3 h-3 text-primary shrink-0" />
        </div>
        <span className="text-lg font-bold truncate block">{movie.voteCount.toLocaleString()}</span>
      </div>
    </>
  );
}

function TrailerModal({ isOpen, onClose, videoKey }: { isOpen: boolean; onClose: () => void; videoKey: string | null }) {
  if (!isOpen || !videoKey) return null;
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative w-full max-w-5xl aspect-video mx-4" onClick={(e) => e.stopPropagation()}>
        <iframe
          src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`}
          className="w-full h-full rounded-2xl"
          allow="autoplay; encrypted-media"
          allowFullScreen
        />
        <button onClick={onClose} className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors">
          <X className="w-8 h-8" />
        </button>
      </div>
    </motion.div>
  );
}

function Lightbox({ images, currentIndex, onClose, onNavigate }: {
  images: { filePath: string; type: string }[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (i: number | null) => void;
}) {
  if (currentIndex === null) return null;
  const img = images[currentIndex];
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="relative max-w-5xl max-h-[90vh] mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="relative w-full h-full flex items-center justify-center">
          <Image
            src={getImageUrl(img.filePath, "original")}
            alt={`Image ${currentIndex + 1}`}
            width={800}
            height={450}
            className="max-h-[85vh] w-auto object-contain rounded-2xl"
            unoptimized
          />
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          <button onClick={() => onNavigate(currentIndex - 1)} disabled={currentIndex === 0} className="p-2 rounded-full bg-black/50 text-white hover:bg-white/10 disabled:opacity-30 transition-all">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={() => onNavigate(currentIndex + 1)} disabled={currentIndex >= images.length - 1} className="p-2 rounded-full bg-black/50 text-white hover:bg-white/10 disabled:opacity-30 transition-all">
            <ChevronRight className="w-5 h-5" />
          </button>
          <button onClick={onClose} className="p-2 rounded-full bg-black/50 text-white hover:bg-white/10 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
          {currentIndex + 1} / {images.length}
        </div>
      </div>
    </motion.div>
  );
}

function WatchProvidersView({ data }: { data: any }) {
  const results = data?.results;
  if (!results) {
    return (
      <div className="glass rounded-2xl p-12 text-center">
        <Globe className="w-12 h-12 text-white/10 mx-auto mb-4" />
        <p className="text-white/40">No streaming information available.</p>
      </div>
    );
  }

  const countries = Object.entries(results);

  return (
    <div className="space-y-6">
      {countries.map(([country, providers]: [string, any]) => (
        <div key={country} className="glass-strong rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Globe className="w-5 h-5 text-accent" />
            {country}
          </h3>
          {providers.flatrate && (
            <div>
              <h4 className="text-xs text-white/40 uppercase tracking-wider mb-2">Stream</h4>
              <div className="flex flex-wrap gap-3">
                {providers.flatrate.map((p: any) => (
                  <ProviderBadge key={p.providerId} provider={p} />
                ))}
              </div>
            </div>
          )}
          {providers.rent && (
            <div>
              <h4 className="text-xs text-white/40 uppercase tracking-wider mb-2">Rent</h4>
              <div className="flex flex-wrap gap-3">
                {providers.rent.map((p: any) => (
                  <ProviderBadge key={p.providerId} provider={p} />
                ))}
              </div>
            </div>
          )}
          {providers.buy && (
            <div>
              <h4 className="text-xs text-white/40 uppercase tracking-wider mb-2">Buy</h4>
              <div className="flex flex-wrap gap-3">
                {providers.buy.map((p: any) => (
                  <ProviderBadge key={p.providerId} provider={p} />
                ))}
              </div>
            </div>
          )}
          {providers.ads && (
            <div>
              <h4 className="text-xs text-white/40 uppercase tracking-wider mb-2">Free with Ads</h4>
              <div className="flex flex-wrap gap-3">
                {providers.ads.map((p: any) => (
                  <ProviderBadge key={p.providerId} provider={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function ProviderBadge({ provider }: { provider: { providerName: string; logoPath: string } }) {
  return (
    <div className="flex flex-col items-center gap-1 group cursor-pointer" title={provider.providerName}>
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 ring-1 ring-white/10 group-hover:ring-accent/50 transition-all">
        {provider.logoPath ? (
          <Image
            src={getImageUrl(provider.logoPath, "w92")}
            alt={provider.providerName}
            width={48} height={48}
            className="w-full h-full object-cover"
            unoptimized
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-white/40">{provider.providerName[0]}</div>
        )}
      </div>
      <span className="text-[10px] text-white/40 truncate max-w-[60px] text-center">{provider.providerName}</span>
    </div>
  );
}
