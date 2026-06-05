"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn, getBackdropUrl, getImageUrl, getYear, formatRuntime, formatRating, formatDate } from "@/lib/utils";
import { RatingCircle } from "@/components/ui/RatingCircle";
import {
  Play, Info, Heart, Bookmark, Share2, ChevronDown,
  Star, Clock, Film, Tv
} from "lucide-react";
import type { MediaItem, MovieDetails, TvDetails, Video } from "@/types/api";

interface HeroSectionProps {
  items: MediaItem[];
  details?: MovieDetails | TvDetails;
  videos?: Video[];
  continueWatching?: { progress: number; duration: number } | null;
  isError?: boolean;
  isLoading?: boolean;
  onRetry?: () => void;
}

function getMediaType(item: MediaItem | MovieDetails | TvDetails): "movie" | "tv" {
  if ("mediaType" in item && item.mediaType) {
    return item.mediaType === "tv" ? "tv" : "movie";
  }
  return "title" in item ? "movie" : "tv";
}

function getTitle(item: MediaItem | MovieDetails | TvDetails): string {
  if ("title" in item && item.title) return item.title;
  if ("name" in item && item.name) return item.name;
  return "";
}

function getReleaseDate(item: MediaItem | MovieDetails | TvDetails): string | undefined {
  if ("releaseDate" in item && item.releaseDate) return item.releaseDate;
  if ("firstAirDate" in item && item.firstAirDate) return item.firstAirDate;
  return undefined;
}

function getGenres(item: MediaItem | MovieDetails | TvDetails): { id: number; name: string }[] {
  if ("genres" in item && item.genres) return item.genres;
  return [];
}

function getTagline(item: MediaItem | MovieDetails | TvDetails): string | undefined {
  if ("tagline" in item && item.tagline) return item.tagline;
  return undefined;
}

function isNewRelease(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  return diff > 0 && diff < 14 * 24 * 60 * 60 * 1000;
}

function isComingSoon(dateStr?: string): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return d.getTime() > Date.now();
}

function getAgeRating(item: MovieDetails | TvDetails): string {
  if ("adult" in item && item.adult) return "R";
  if ("status" in item && item.status === "Released") return "PG-13";
  return "PG";
}

export function HeroSection({
  items, details, videos, continueWatching,
  isError, isLoading, onRetry
}: HeroSectionProps) {
  const [current, setCurrent] = useState(0);
  const [playingTrailer, setPlayingTrailer] = useState(false);
  const [trailerId, setTrailerId] = useState<string | null>(null);
  const [favorited, setFavorited] = useState(false);
  const [watchlisted, setWatchlisted] = useState(false);
  const trailerRef = useRef<HTMLIFrameElement>(null);

  const featured = items?.slice(0, 5) || [];
  const item = details || featured[current] || null;
  const hasVideo = videos && videos.length > 0;

  const handlePlayTrailer = useCallback(() => {
    if (!hasVideo) return;
    const trailer = videos!.find(
      v => v.site === "YouTube" && v.type === "Trailer" && v.official
    ) || videos!.find(v => v.site === "YouTube" && v.type === "Trailer")
      || videos![0];
    setTrailerId(trailer.key);
    setPlayingTrailer(true);
  }, [hasVideo, videos]);

  const handleCloseTrailer = useCallback(() => {
    setPlayingTrailer(false);
    setTrailerId(null);
    if (trailerRef.current) {
      trailerRef.current.src = "";
    }
  }, []);

  if (isLoading) {
    return (
      <section className="relative h-[85vh] w-full overflow-hidden">
        <div className="skeleton absolute inset-0 rounded-none" />
      </section>
    );
  }

  if (isError) {
    return (
      <section className="relative h-[85vh] w-full overflow-hidden flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-white/60 text-lg">Failed to load hero content</p>
          {onRetry && (
            <button onClick={onRetry} className="btn-primary">
              Retry
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!item) return null;

  const title = getTitle(item);
  const releaseDate = getReleaseDate(item);
  const genres = getGenres(item);
  const tagline = getTagline(item);
  const mediaType = getMediaType(item);
  const ageRating = details ? getAgeRating(details) : null;
  const runtime = details && "runtime" in details ? details.runtime : undefined;
  const voteAverage = "voteAverage" in item ? item.voteAverage : 0;
  const voteCount = "voteCount" in item ? item.voteCount : 0;
  const backdrop = "backdropPath" in item ? item.backdropPath : null;
  const showBadge = isNewRelease(releaseDate) ? "new" : isComingSoon(releaseDate) ? "coming-soon" : null;
  const episodeInfo = details && "seasons" in details ? { season: 1, episode: 5 } : null;

  return (
    <section className="relative h-[90vh] min-h-[600px] w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={item.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <motion.div
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            exit={{ scale: 1.05 }}
            transition={{ duration: 8, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={getBackdropUrl(backdrop)}
              alt={title}
              fill
              priority
              unoptimized
              className="object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "/images/placeholder.jpg";
              }}
            />
          </motion.div>
          <div className="hero-gradient absolute inset-0" />
          <div className="hero-gradient-left absolute inset-0" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/30 via-transparent to-background/30" />
        </motion.div>
      </AnimatePresence>

      {showBadge && (
        <div className="absolute top-6 left-6 z-20">
          <span className={cn(
            "px-3 py-1.5 text-xs font-bold rounded-full backdrop-blur-sm",
            showBadge === "new"
              ? "bg-accent/20 text-accent-light border border-accent/30"
              : "bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30"
          )}>
            {showBadge === "new" ? "New Release" : "Coming Soon"}
          </span>
        </div>
      )}

      {ageRating && (
        <div className="absolute top-6 right-6 z-20">
          <span className="px-2.5 py-1 text-xs font-bold bg-white/10 backdrop-blur-sm rounded border border-white/10">
            {ageRating}
          </span>
        </div>
      )}

      <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12 lg:p-16 z-10">
        <div className="max-w-[1600px] mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <span className="px-3 py-1 text-xs font-semibold bg-primary/80 backdrop-blur-sm rounded-full">
                  {mediaType === "tv" ? "TV Series" : "Movie"}
                </span>
                <span className="flex items-center gap-1 text-sm text-accent font-semibold">
                  <Star className="w-4 h-4 fill-accent" />
                  {formatRating(voteAverage)}
                </span>
                {voteCount > 0 && (
                  <span className="text-xs text-white/40">
                    ({voteCount.toLocaleString()})
                  </span>
                )}
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold mb-3 text-balance leading-tight text-shadow-glow">
                {title}
              </h1>

              {tagline && (
                <p className="text-base sm:text-lg text-accent-light/80 font-medium mb-3">
                  {tagline}
                </p>
              )}

              {"overview" in item && item.overview && (
                <p className="truncate-3 text-sm sm:text-base text-white/60 leading-relaxed mb-4 max-w-xl">
                  {item.overview}
                </p>
              )}

              <div className="flex items-center gap-3 text-sm text-white/50 mb-4 flex-wrap">
                {releaseDate && <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{getYear(releaseDate)}</span>}
                {runtime && <span>{formatRuntime(runtime)}</span>}
                <RatingCircle rating={voteAverage} size="sm" />
                {genres.slice(0, 3).map((genre) => (
                  <span key={genre.id} className="chip text-xs">
                    {genre.name}
                  </span>
                ))}
                {episodeInfo && (
                  <span className="text-xs bg-white/5 px-2 py-0.5 rounded-full">
                    S{episodeInfo.season}:E{episodeInfo.episode}
                  </span>
                )}
              </div>

              {continueWatching && (
                <div className="mb-5 w-full max-w-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs text-white/50">Continue Watching</span>
                    <span className="text-xs text-white/40">
                      {Math.round(continueWatching.progress / 60)}m / {Math.round(continueWatching.duration / 60)}m
                    </span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${(continueWatching.progress / continueWatching.duration) * 100}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 flex-wrap">
                <Link
                  href={`/${mediaType}/${item.id}`}
                  className="btn-accent flex items-center gap-2 px-8 py-3"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Watch Now
                </Link>
                {hasVideo && (
                  <button
                    onClick={handlePlayTrailer}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Film className="w-5 h-5" />
                    Trailer
                  </button>
                )}
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setFavorited(!favorited)}
                  className={cn(
                    "btn-icon w-10 h-10 rounded-full flex items-center justify-center",
                    favorited && "text-neon-pink"
                  )}
                >
                  <Heart className={cn("w-5 h-5", favorited && "fill-neon-pink")} />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => setWatchlisted(!watchlisted)}
                  className={cn(
                    "btn-icon w-10 h-10 rounded-full flex items-center justify-center",
                    watchlisted && "text-accent"
                  )}
                >
                  <Bookmark className={cn("w-5 h-5", watchlisted && "fill-accent")} />
                </motion.button>
                <button
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({ title, url: `/${mediaType}/${item.id}` });
                    }
                  }}
                  className="btn-icon w-10 h-10 rounded-full flex items-center justify-center"
                >
                  <Share2 className="w-5 h-5" />
                </button>
                <Link
                  href={`/${mediaType}/${item.id}`}
                  className="btn-icon w-10 h-10 rounded-full flex items-center justify-center"
                >
                  <Info className="w-5 h-5" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-2 mt-8">
            {featured.map((_, i) => (
              <button
                key={i}
                onClick={() => { setCurrent(i); setPlayingTrailer(false); }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-500",
                  i === current
                    ? "w-10 bg-primary-light"
                    : "w-3 bg-white/20 hover:bg-white/40"
                )}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden sm:block animate-float">
        <ChevronDown className="w-6 h-6 text-white/30" />
      </div>

      <AnimatePresence>
        {playingTrailer && trailerId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
            onClick={handleCloseTrailer}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-5xl aspect-video mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <iframe
                ref={trailerRef}
                src={`https://www.youtube.com/embed/${trailerId}?autoplay=1&rel=0`}
                className="w-full h-full rounded-2xl shadow-2xl"
                allow="autoplay; encrypted-media"
                allowFullScreen
              />
              <button
                onClick={handleCloseTrailer}
                className="absolute -top-3 -right-3 w-10 h-10 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors shadow-xl"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
