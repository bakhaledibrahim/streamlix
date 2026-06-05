"use client";

import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import {
  Play, Clapperboard, Bookmark, BookmarkCheck, Heart, Share2,
  Star, ChevronDown, ChevronUp, ExternalLink, MessageSquare,
  Film, Tv, Calendar, Clock, Globe, Users, Quote, Check,
  X, Plus, Image as ImageIcon, Maximize2, Monitor,
} from "lucide-react";
import {
  tvApi, favoritesApi, watchlistApi, ratingsApi, reviewsApi,
} from "@/services/endpoints";
import {
  getImageUrl, getBackdropUrl, getLogoUrl, formatRating, formatRuntime,
  formatDate, getYear, truncate, cn,
} from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { Badge } from "@/components/ui/Badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { GlassCard } from "@/components/ui/GlassCard";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { CastCarousel } from "@/components/features/details/CastCarousel";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import type { CastMember, CrewMember, Review, MediaItem } from "@/types/api";
import toast from "react-hot-toast";

interface Episode {
  id: number;
  name: string;
  overview: string;
  stillPath: string | null;
  airDate: string;
  episodeNumber: number;
  seasonNumber: number;
  voteAverage: number;
  voteCount: number;
}

export default function TvDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();

  const [activeTab, setActiveTab] = useState("overview");
  const [expandedSeason, setExpandedSeason] = useState<number | null>(null);
  const [mediaTab, setMediaTab] = useState<"videos" | "images">("videos");
  const [reviewSort, setReviewSort] = useState<"newest" | "highest" | "lowest">("newest");
  const [expandedReviews, setExpandedReviews] = useState<Set<number>>(new Set());
  const [isWritingReview, setIsWritingReview] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [showSidebar, setShowSidebar] = useState(false);

  const { data: tv, isLoading } = useQuery({
    queryKey: ["tv", id],
    queryFn: () => tvApi.getDetails(id),
    select: (res) => res.data.data,
  });

  const { data: credits } = useQuery({
    queryKey: ["tv", id, "credits"],
    queryFn: () => tvApi.getCredits(id),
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
    queryKey: ["tv", id, "videos"],
    queryFn: () => tvApi.getVideos(id),
    select: (res) => res.data.data?.results as any[],
  });

  const { data: images } = useQuery({
    queryKey: ["tv", id, "images"],
    queryFn: () => tvApi.getImages(id),
    select: (res) => res.data.data as { backdrops?: any[]; posters?: any[] },
  });

  const { data: reviews } = useQuery({
    queryKey: ["tv", id, "reviews"],
    queryFn: () => tvApi.getReviews(id),
    select: (res) => res.data.data?.results as Review[] | undefined,
  });

  const { data: externalIds } = useQuery({
    queryKey: ["tv", id, "external_ids"],
    queryFn: () => tvApi.getExternalIds(id),
    select: (res) => res.data.data as any,
  });

  const { data: recommendations } = useQuery({
    queryKey: ["tv", id, "recommendations"],
    queryFn: () => tvApi.getRecommendations(id),
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const { data: similar } = useQuery({
    queryKey: ["tv", id, "similar"],
    queryFn: () => tvApi.getSimilar(id),
    select: (res) => res.data.data?.results as MediaItem[] | undefined,
  });

  const { data: seasonEpisodes, isLoading: loadingEpisodes } = useQuery({
    queryKey: ["tv", id, "season", expandedSeason],
    queryFn: () => tvApi.getSeason(id, expandedSeason!),
    select: (res) => res.data.data?.episodes as Episode[],
    enabled: expandedSeason !== null,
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

  const allImages = useMemo(() => {
    const result: { filePath: string; type: "backdrop" | "poster" }[] = [];
    if (images?.backdrops) for (const b of images.backdrops) result.push({ filePath: b.filePath, type: "backdrop" });
    if (images?.posters) for (const p of images.posters) result.push({ filePath: p.filePath, type: "poster" });
    return result;
  }, [images]);

  const sortedReviews = useMemo(() => {
    if (!reviews) return [];
    const copy = [...reviews];
    if (reviewSort === "newest") return copy.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    if (reviewSort === "highest") return copy.sort((a, b) => b.rating - a.rating);
    return copy.sort((a, b) => a.rating - b.rating);
  }, [reviews, reviewSort]);

  const addFavoriteMutation = useMutation({
    mutationFn: () => isFavorite ? favoritesApi.removeTv(id) : favoritesApi.addTv(id, (tv as any)?.name ?? "", (tv as any)?.posterPath ?? undefined),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["favorites"] }); toast.success(isFavorite ? "Removed from favorites" : "Added to favorites"); },
  });

  const addWatchlistMutation = useMutation({
    mutationFn: () => isInWatchlist ? watchlistApi.removeTv(id) : watchlistApi.addTv(id, (tv as any)?.name ?? "", (tv as any)?.posterPath ?? undefined),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["watchlist"] }); toast.success(isInWatchlist ? "Removed from watchlist" : "Added to watchlist"); },
  });

  const rateMutation = useMutation({
    mutationFn: (rating: number) => ratingsApi.addOrUpdate({ mediaType: "tv", mediaId: id, rating }),
    onSuccess: () => { setIsRatingOpen(false); toast.success("Rating saved"); },
  });

  const reviewMutation = useMutation({
    mutationFn: () => reviewsApi.create({ mediaType: "tv", mediaId: id, content: reviewText, rating: reviewRating }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tv", id, "reviews"] });
      setIsWritingReview(false); setReviewText(""); setReviewRating(0);
      toast.success("Review submitted");
    },
    onError: () => toast.error("Failed to submit review"),
  });

  const ratingDistribution = useMemo(() => {
    if (!reviews || reviews.length === 0) return [];
    const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of reviews) {
      const key = Math.ceil(r.rating) as keyof typeof dist;
      if (key in dist) dist[key]++;
    }
    const maxCount = Math.max(...Object.values(dist), 1);
    return Object.entries(dist).map(([stars, count]) => ({ stars: Number(stars), count, percentage: (count / maxCount) * 100 }));
  }, [reviews]);

  if (isLoading || !tv) return <DetailSkeleton />;

  const trailer = videos?.find((v: any) => v.type === "Trailer" && v.site === "YouTube");

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "seasons", label: "Seasons" },
    { id: "cast", label: "Cast" },
    { id: "crew", label: "Crew" },
    { id: "media", label: "Media" },
    { id: "reviews", label: "Reviews" },
    { id: "similar", label: "Similar" },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <TrailerModal isOpen={isTrailerOpen} onClose={() => setIsTrailerOpen(false)} videoKey={trailer?.key || null} />

      <section className="relative min-h-[60vh] md:min-h-[80vh] lg:min-h-[90vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={getBackdropUrl(tv.backdropPath)}
            alt={tv.name}
            fill
            priority
            className="object-cover scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0F]/80 via-transparent to-transparent" />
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
                  src={getImageUrl(tv.posterPath, "w500")}
                  alt={tv.name}
                  fill
                  priority
                  className="object-cover"
                />
              </div>
              <div className="flex md:hidden flex-1 min-w-0 pt-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <RatingCircle rating={tv.voteAverage} size="sm" />
                  <span className="text-white/60 text-xs">{formatRating(tv.voteAverage)}</span>
                  <span className="text-white/30 text-xs">|</span>
                  <span className="text-white/50 text-xs">{tv.numberOfSeasons} Seasons</span>
                  <span className="text-white/30 text-xs">|</span>
                  <span className="text-white/50 text-xs">{tv.numberOfEpisodes} Episodes</span>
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
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-white leading-tight">{tv.name}</h1>
                {tv.tagline && <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/50 italic leading-relaxed">&ldquo;{tv.tagline}&rdquo;</p>}
              </div>

              <div className="hidden md:flex flex-wrap items-center gap-3">
                <RatingCircle rating={tv.voteAverage} size="lg" />
                <span className="text-white/60 text-sm">{formatRating(tv.voteAverage)} / 10</span>
                <span className="text-white/30">|</span>
                <span className="text-white/50 text-sm">{tv.voteCount.toLocaleString()} votes</span>
              </div>

              <div className="hidden md:flex flex-wrap items-center gap-3 text-xs md:text-sm">
                <span className="flex items-center gap-1 md:gap-1.5 text-white/60">
                  <Calendar className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                  {getYear(tv.firstAirDate)} - {tv.lastAirDate ? getYear(tv.lastAirDate) : "Present"}
                </span>
                <span className="flex items-center gap-1 md:gap-1.5 text-white/60">
                  <Tv className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                  {tv.numberOfSeasons} Seasons &middot; {tv.numberOfEpisodes} Episodes
                </span>
                {tv.episodeRunTime?.[0] && (
                  <span className="flex items-center gap-1 md:gap-1.5 text-white/60">
                    <Clock className="w-3.5 md:w-4 h-3.5 md:h-4 text-accent" />
                    {formatRuntime(tv.episodeRunTime[0])} per ep
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 md:gap-2">
                {tv.genres?.slice(0, 4).map((g: any) => (
                  <Link key={g.id} href={`/tv?genre=${g.id}`}>
                    <Badge variant="primary" className="text-[10px] md:text-xs px-2 md:px-3 py-0.5 md:py-1">{g.name}</Badge>
                  </Link>
                ))}
                {tv.genres && tv.genres.length > 4 && (
                  <Badge variant="outline" className="text-[10px] md:text-xs px-2 py-0.5 md:py-1">+{tv.genres.length - 4}</Badge>
                )}
                <Badge variant={tv.status === "Returning Series" ? "accent" : "outline"} className="text-[10px] md:text-xs px-2 py-0.5 md:py-1">{tv.status}</Badge>
              </div>

              {tv.networks?.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                  {tv.networks.map((n: any) => (
                    <div key={n.id} className="flex items-center gap-1.5 md:gap-2 glass px-2 md:px-3 py-1 md:py-1.5 rounded-lg">
                      {n.logoPath && (
                        <Image src={getLogoUrl(n.logoPath)} alt={n.name} width={20} height={20} className="md:w-6 md:h-6 object-contain" />
                      )}
                      <span className="text-[10px] md:text-xs text-white/70">{n.name}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5 md:gap-2 pt-1 md:pt-2">
                <Link href="#watch" className="inline-flex items-center gap-1.5 md:gap-2 bg-accent hover:bg-accent-light text-white px-4 md:px-6 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/25">
                  <Play className="w-3.5 md:w-5 h-3.5 md:h-5 fill-current" />
                  Watch Now
                </Link>
                {trailer && (
                  <button onClick={() => setIsTrailerOpen(true)} className="inline-flex items-center gap-1.5 md:gap-2 bg-white/10 hover:bg-white/20 text-white/80 hover:text-white px-3 md:px-5 py-2 md:py-2.5 rounded-xl text-xs md:text-sm font-medium transition-all">
                    <Clapperboard className="w-3.5 md:w-5 h-3.5 md:h-5" />
                    <span className="hidden sm:inline">Trailer</span>
                  </button>
                )}
                {isAuthenticated && (
                  <>
                    <button onClick={() => addWatchlistMutation.mutate()} className={cn("p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all", isInWatchlist && "text-accent")} aria-label={isInWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}>
                      {isInWatchlist ? <BookmarkCheck className="w-4 md:w-5 h-4 md:h-5" /> : <Bookmark className="w-4 md:w-5 h-4 md:h-5" />}
                    </button>
                    <button onClick={() => addFavoriteMutation.mutate()} className={cn("p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all", isFavorite && "text-red-500")} aria-label={isFavorite ? "Remove from Favorites" : "Add to Favorites"}>
                      <Heart className={cn("w-4 md:w-5 h-4 md:h-5", isFavorite && "fill-current")} />
                    </button>
                    <button onClick={() => setIsRatingOpen(!isRatingOpen)} className={cn("p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all")} aria-label="Rate this show">
                      <Star className="w-4 md:w-5 h-4 md:h-5" />
                    </button>
                  </>
                )}
                <button onClick={() => { if (navigator.share) navigator.share({ title: tv.name, url: window.location.href }); else { navigator.clipboard.writeText(window.location.href); toast.success("Link copied"); } }} className="p-1.5 md:p-2.5 rounded-xl hover:bg-white/10 transition-all" aria-label="Share">
                  <Share2 className="w-4 md:w-5 h-4 md:h-5" />
                </button>
              </div>

              {isRatingOpen && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-strong rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center gap-2 md:gap-3">
                  <span className="text-xs md:text-sm text-white/60">Rate:</span>
                  <div className="flex gap-0.5 md:gap-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
                      <button key={r} onClick={() => rateMutation.mutate(r)} onMouseEnter={() => setHoverRating(r)} onMouseLeave={() => setHoverRating(0)} className="transition-all hover:scale-110">
                        <Star className={cn("w-5 md:w-6 h-5 md:h-6 transition-colors", (hoverRating || 0) >= r ? "text-yellow-400 fill-yellow-400" : "text-white/20")} />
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
        <Tabs value={activeTab} onValueChange={setActiveTab} scrollable className="mb-8">
          <TabsList scrollable>
            {tabs.map((tab) => (
              <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-8">
            <div className="space-y-8 min-w-0">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="glass-strong rounded-2xl p-6 lg:p-8">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Quote className="w-5 h-5 text-accent" />
                    Overview
                  </h2>
                  <p className="text-white/70 leading-relaxed text-lg">{tv.overview}</p>
                </div>
              </motion.div>

              {credits?.cast && credits.cast.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                  <div className="glass-strong rounded-2xl p-6">
                    <CastCarousel cast={credits.cast.slice(0, 10)} title="Starring" />
                    <div className="mt-4 text-center">
                      <button onClick={() => setActiveTab("cast")} className="text-sm text-accent hover:text-accent-light transition-colors flex items-center gap-1 justify-center">
                        Full Cast & Crew <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {tv.createdBy?.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <div className="glass-strong rounded-2xl p-6">
                    <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider mb-4">Created By</h3>
                    <div className="flex gap-4 flex-wrap">
                      {tv.createdBy.map((c: any) => (
                        <Link key={c.id} href={`/person/${c.id}`} className="flex items-center gap-3 glass rounded-xl p-3 hover:bg-white/5 transition-colors">
                          <div className="w-12 h-12 rounded-full overflow-hidden bg-white/10">
                            {c.profilePath && <Image src={getImageUrl(c.profilePath, "w185")} alt={c.name} width={48} height={48} className="object-cover w-full h-full" />}
                          </div>
                          <span className="font-medium text-white">{c.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {tv.seasons && tv.seasons.length > 0 && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <div className="glass-strong rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider">Seasons</h3>
                      <button onClick={() => setActiveTab("seasons")} className="text-sm text-accent hover:text-accent-light transition-colors flex items-center gap-1">
                        View All <ChevronDown className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {tv.seasons.slice(0, 4).map((s: any) => (
                        <button key={s.id} onClick={() => { setExpandedSeason(s.seasonNumber); setActiveTab("seasons"); }} className="glass rounded-xl overflow-hidden hover:bg-white/5 transition-colors group text-left">
                          <div className="relative aspect-[2/3] bg-white/5">
                            {s.posterPath ? (
                              <Image src={getImageUrl(s.posterPath, "w342")} alt={s.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold text-white/10">S{s.seasonNumber}</div>
                            )}
                          </div>
                          <div className="p-3">
                            <p className="text-sm font-medium truncate text-white">{s.name}</p>
                            <p className="text-xs text-white/40">{s.episodeCount} Episodes</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <aside className="space-y-6 lg:sticky lg:top-24 min-w-0">
              <div className="lg:hidden">
                <button
                  onClick={() => setShowSidebar(!showSidebar)}
                  className="w-full glass-strong rounded-2xl p-4 flex items-center justify-between text-sm text-white/60 hover:text-white transition-colors"
                >
                  <span className="font-semibold text-white/80">Show Info</span>
                  {showSidebar ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                <AnimatePresence>
                  {showSidebar && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="glass-strong rounded-2xl p-6 space-y-4 mt-2">
                        <ShowInfoContent tv={tv} externalIds={externalIds} />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="hidden lg:block">
                <div className="glass-strong rounded-2xl p-6 space-y-4 sticky top-24">
                  <ShowInfoContent tv={tv} externalIds={externalIds} />
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "seasons" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {tv.seasons?.map((season: any) => (
                <div key={season.id}>
                  <button
                    onClick={() => setExpandedSeason(expandedSeason === season.seasonNumber ? null : season.seasonNumber)}
                    className="w-full glass rounded-xl overflow-hidden hover:bg-white/5 transition-colors group text-left"
                  >
                    <div className="relative aspect-[2/3] bg-white/5">
                      {season.posterPath ? (
                        <Image src={getImageUrl(season.posterPath, "w342")} alt={season.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                          <span className="text-5xl font-bold text-white/20">S{season.seasonNumber}</span>
                        </div>
                      )}
                      {season.voteAverage > 0 && (
                        <div className="absolute top-2 right-2"><RatingCircle rating={season.voteAverage} size="sm" /></div>
                      )}
                      {expandedSeason === season.seasonNumber && (
                        <div className="absolute top-2 left-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full">Open</div>
                      )}
                    </div>
                    <div className="p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium truncate text-white">{season.name}</p>
                        {expandedSeason === season.seasonNumber ? <ChevronUp className="w-4 h-4 text-white/40 flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-white/40 flex-shrink-0" />}
                      </div>
                      <p className="text-xs text-white/40">{season.episodeCount} Episodes</p>
                      {season.airDate && <p className="text-xs text-white/30">{getYear(season.airDate)}</p>}
                    </div>
                  </button>

                  {expandedSeason === season.seasonNumber && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 space-y-3 col-span-full"
                    >
                      {season.overview && <p className="text-sm text-white/50 px-1">{truncate(season.overview, 200)}</p>}
                      {loadingEpisodes ? (
                        <div className="flex items-center justify-center py-8">
                          <div className="skeleton h-4 w-32 rounded" />
                        </div>
                      ) : seasonEpisodes && seasonEpisodes.length > 0 ? (
                        <div className="space-y-2">
                          {seasonEpisodes.map((ep: Episode) => (
                            <div key={ep.id} className="glass rounded-xl p-4 flex gap-4 hover:bg-white/5 transition-colors">
                              {ep.stillPath ? (
                                <div className="flex-shrink-0 w-28 aspect-video rounded-lg overflow-hidden bg-white/5">
                                  <Image src={getImageUrl(ep.stillPath, "w185")} alt={ep.name} width={112} height={63} className="object-cover w-full h-full" />
                                </div>
                              ) : (
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary-light">
                                  {ep.episodeNumber}
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1">
                                  <h4 className="text-sm font-medium text-white truncate">{ep.episodeNumber}. {ep.name}</h4>
                                  {ep.voteAverage > 0 && <Badge variant="accent">{formatRating(ep.voteAverage)}</Badge>}
                                </div>
                                {ep.overview && <p className="text-xs text-white/40 line-clamp-2">{ep.overview}</p>}
                                <div className="flex items-center gap-3 mt-2 text-xs text-white/30">
                                  {ep.airDate && <span>{formatDate(ep.airDate)}</span>}
                                  <button className="ml-auto text-accent hover:text-accent-light flex items-center gap-1">
                                    <Check className="w-3 h-3" /> Mark watched
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-white/30 text-center py-4">No episode details available</p>
                      )}
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "cast" && credits?.cast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <CastCarousel cast={credits.cast} title="Cast" />
          </motion.div>
        )}

        {activeTab === "crew" && credits?.crew && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h2 className="text-xl font-semibold mb-6 text-white">Crew</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {credits.crew.map((member: CrewMember) => (
                <Link href={`/person/${member.id}`} key={`${member.id}-${member.job}`} className="glass rounded-xl p-4 text-center hover:bg-white/5 transition-colors group">
                  <div className="w-16 h-16 mx-auto rounded-full overflow-hidden bg-white/5 ring-2 ring-white/5 group-hover:ring-primary/50 transition-all mb-2">
                    {member.profilePath ? (
                      <Image src={getImageUrl(member.profilePath, "w185")} alt={member.name} width={64} height={64} className="object-cover w-full h-full" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl font-bold text-white/20">{member.name[0]}</div>
                    )}
                  </div>
                  <p className="text-sm font-medium text-white truncate">{member.name}</p>
                  <p className="text-xs text-white/40 truncate">{member.job}</p>
                </Link>
              ))}
            </div>
          </motion.div>
        )}

        {activeTab === "media" && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="pill-nav">
              <button onClick={() => setMediaTab("videos")} className={cn("pill-nav-item", mediaTab === "videos" && "pill-nav-item-active")}>Videos</button>
              <button onClick={() => setMediaTab("images")} className={cn("pill-nav-item", mediaTab === "images" && "pill-nav-item-active")}>Images</button>
            </div>

            {mediaTab === "videos" && (
              <>
                {videos && videos.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {videos.slice(0, 18).map((video: any) => (
                      <a key={video.id} href={`https://www.youtube.com/watch?v=${video.key}`} target="_blank" rel="noopener noreferrer" className="glass rounded-xl overflow-hidden group cursor-pointer">
                        <div className="relative aspect-video bg-white/5">
                          <Image src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`} alt={video.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-primary/80 transition-colors">
                              <Play className="w-6 h-6 fill-white ml-1" />
                            </div>
                          </div>
                        </div>
                        <div className="p-3">
                          <p className="text-sm font-medium text-white truncate">{video.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary-light">{video.type}</span>
                            <span className="text-xs text-white/40">{video.site}</span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <Film className="w-16 h-16 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">No videos available</p>
                  </div>
                )}
              </>
            )}

            {mediaTab === "images" && (
              <>
                {allImages.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {allImages.slice(0, 24).map((img, i) => (
                      <div key={`${img.type}-${i}`} className={cn("relative rounded-xl overflow-hidden group cursor-pointer", img.type === "poster" ? "aspect-[2/3]" : "aspect-video")}>
                        <Image src={getImageUrl(img.filePath, img.type === "poster" ? "w342" : "w780")} alt={`${img.type} ${i + 1}`} fill className="object-cover group-hover:scale-110 transition-transform duration-500" unoptimized />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <Maximize2 className="w-6 h-6 text-white" />
                        </div>
                        <Badge variant="outline" className="absolute bottom-2 left-2">{img.type === "poster" ? "Poster" : "Backdrop"}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <ImageIcon className="w-16 h-16 text-white/10 mx-auto mb-4" />
                    <p className="text-white/40">No images available</p>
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
                <button onClick={() => setIsWritingReview(!isWritingReview)} className="btn-primary flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" /> Write a Review
                </button>
                {isWritingReview && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-4 space-y-3">
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((r) => (
                        <button key={r} onClick={() => setReviewRating(r)}><Star className={cn("w-6 h-6", reviewRating >= r ? "text-yellow-400 fill-yellow-400" : "text-white/20")} /></button>
                      ))}
                    </div>
                    <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} placeholder="Share your thoughts..." className="w-full h-32 glass rounded-xl p-4 text-sm text-white placeholder-white/30 resize-none focus:outline-none focus:ring-2 focus:ring-accent/50" />
                    <button onClick={() => reviewMutation.mutate()} disabled={!reviewText.trim() || !reviewRating || reviewMutation.isPending} className="btn-accent px-6 py-2 rounded-xl text-sm disabled:opacity-50">Submit Review</button>
                  </motion.div>
                )}
              </div>
            )}

            {reviews && reviews.length > 0 && (
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Reviews ({reviews.length})</h3>
                <select value={reviewSort} onChange={(e) => setReviewSort(e.target.value as any)} className="glass-select text-sm">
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
                        <motion.div initial={{ width: 0 }} animate={{ width: `${d.percentage}%` }} transition={{ duration: 0.5 }} className="h-full bg-yellow-400 rounded-full" />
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
                  <ReviewCard key={review.id} review={review} isExpanded={expandedReviews.has(review.id)} onToggle={() => setExpandedReviews((prev) => { const next = new Set(prev); if (next.has(review.id)) next.delete(review.id); else next.add(review.id); return next; })} />
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <MessageSquare className="w-16 h-16 text-white/10 mx-auto mb-4" />
                <p className="text-white/40">No reviews yet</p>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "similar" && similar && similar.length > 0 && (
          <ContentRow title="Similar Shows" items={similar} />
        )}
      </section>
    </div>
  );
}

function TrailerModal({ isOpen, onClose, videoKey }: { isOpen: boolean; onClose: () => void; videoKey: string | null }) {
  if (!isOpen || !videoKey) return null;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-5xl aspect-video mx-4" onClick={(e) => e.stopPropagation()}>
        <iframe src={`https://www.youtube.com/embed/${videoKey}?autoplay=1`} className="w-full h-full rounded-2xl" allow="autoplay; encrypted-media" allowFullScreen />
        <button onClick={onClose} className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors"><X className="w-8 h-8" /></button>
      </div>
    </motion.div>
  );
}

function ReviewCard({ review, isExpanded, onToggle }: { review: Review; isExpanded: boolean; onToggle: () => void }) {
  const isLong = review.content.length > 300;
  return (
    <div className="glass rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 flex items-center justify-center text-sm font-bold">{review.username[0].toUpperCase()}</div>
          <div><p className="text-sm font-medium">{review.username}</p><p className="text-xs text-white/40">{formatDate(review.createdAt)}</p></div>
        </div>
        <div className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /><span className="text-sm font-medium">{review.rating}</span></div>
      </div>
      <p className="text-sm text-white/70 leading-relaxed whitespace-pre-line">{isExpanded || !isLong ? review.content : review.content.slice(0, 300) + "..."}</p>
      {isLong && <button onClick={onToggle} className="flex items-center gap-1 text-xs text-accent hover:text-accent-light transition-colors">{isExpanded ? <>Show less <ChevronUp className="w-3 h-3" /></> : <>Read more <ChevronDown className="w-3 h-3" /></>}</button>}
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

function ShowInfoContent({ tv, externalIds }: { tv: any; externalIds: any }) {
  return (
    <>
      <div>
        <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider">Show Info</h3>
        <div className="space-y-3 mt-3">
          <InfoRow label="Type" value={tv.type} />
          <InfoRow label="Status" value={tv.status} />
          <InfoRow label="Language" value={(tv.originalLanguage || "").toUpperCase()} />
          <InfoRow label="First Air Date" value={formatDate(tv.firstAirDate)} />
          {tv.lastAirDate && <InfoRow label="Last Air Date" value={formatDate(tv.lastAirDate)} />}
          <InfoRow label="Seasons" value={String(tv.numberOfSeasons)} />
          <InfoRow label="Episodes" value={String(tv.numberOfEpisodes)} />
          {tv.episodeRunTime?.[0] && <InfoRow label="Episode Runtime" value={formatRuntime(tv.episodeRunTime[0])} />}
          {tv.originCountry?.length > 0 && <InfoRow label="Origin" value={tv.originCountry.join(", ")} />}
        </div>
      </div>

      {externalIds && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider">External Links</h3>
          <div className="space-y-2">
            {externalIds.imdbId && (
              <a href={`https://www.imdb.com/title/${externalIds.imdbId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-yellow-400/70 hover:text-yellow-400 transition-colors">
                IMDb <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            )}
            {externalIds.facebookId && (
              <a href={`https://www.facebook.com/${externalIds.facebookId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-400/70 hover:text-blue-400 transition-colors">
                Facebook <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            )}
            {externalIds.twitterId && (
              <a href={`https://x.com/${externalIds.twitterId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-sky-400/70 hover:text-sky-400 transition-colors">
                X (Twitter) <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            )}
            {externalIds.instagramId && (
              <a href={`https://www.instagram.com/${externalIds.instagramId}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-pink-400/70 hover:text-pink-400 transition-colors">
                Instagram <ExternalLink className="w-3 h-3 ml-auto" />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
