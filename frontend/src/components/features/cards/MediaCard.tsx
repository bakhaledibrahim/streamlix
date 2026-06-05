"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn, getImageUrl, formatRating, getYear } from "@/lib/utils";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { Play, Star, Heart, Bookmark } from "lucide-react";
import type { MediaItem } from "@/types/api";
import { useState } from "react";

interface MediaCardProps {
  item: MediaItem;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "portrait" | "landscape";
  index?: number;
  progress?: number;
  showQuickAction?: boolean;
  className?: string;
}

const sizeMap = {
  sm: "w-[140px]",
  md: "w-[160px]",
  lg: "w-[185px]",
  xl: "w-[220px]",
};

function getRatingColor(rating: number): string {
  if (rating >= 7) return "text-accent border-accent/30 bg-accent/10";
  if (rating >= 5) return "text-warning border-warning/30 bg-warning/10";
  return "text-error border-error/30 bg-error/10";
}

export function MediaCard({
  item, size = "md", variant = "portrait", index = 0,
  progress, showQuickAction = true, className
}: MediaCardProps) {
  const [isFavorited, setIsFavorited] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const href = item.mediaType === "tv" ? `/tv/${item.id}` : item.mediaType === "person" ? `/person/${item.id}` : `/movie/${item.id}`;
  const title = item.title || item.name || "";
  const releaseDate = item.releaseDate || item.firstAirDate || "";

  if (variant === "landscape") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.4 }}
        className={cn("group relative flex-shrink-0", className)}
      >
        <Link href={href} className="block">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-surface card-hover-glow">
            {item.backdropPath && !imageError ? (
              <Image
                src={getImageUrl(item.backdropPath, "w780")}
                alt={title}
                fill
                sizes="400px"
                unoptimized
                className={cn(
                  "object-cover transition-all duration-500 group-hover:scale-110",
                  imageLoaded ? "opacity-100" : "opacity-0"
                )}
                loading="lazy"
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-white/20 text-sm bg-surface">
                No Image
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3">
              <h3 className="text-sm font-medium text-white truncate">{title}</h3>
              <div className="flex items-center gap-2 text-xs text-white/60 mt-1">
                <span className="flex items-center gap-1 text-accent">
                  <Star className="w-3 h-3 fill-accent" />
                  {formatRating(item.voteAverage)}
                </span>
                <span>{getYear(releaseDate)}</span>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={cn("group relative flex-shrink-0", sizeMap[size], className)}
    >
      <Link href={href} className="block">
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-surface card-hover-glow">
          {item.posterPath && !imageError ? (
            <Image
              src={getImageUrl(item.posterPath, "w342")}
              alt={title}
              fill
              sizes="200px"
              unoptimized
              className={cn(
                "object-cover transition-all duration-500 group-hover:scale-110",
                imageLoaded ? "opacity-100" : "opacity-0"
              )}
              loading="lazy"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-white/20 text-sm bg-surface">
              No Image
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {showQuickAction && (
              <div className="absolute bottom-3 left-3 right-3 space-y-2">
                <div className="flex items-center justify-center">
                  <span className="w-10 h-10 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary-light transition-colors shadow-lg shadow-primary/30">
                    <Play className="w-5 h-5 fill-white ml-0.5" />
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs px-1">
                  <span className="flex items-center gap-1 text-accent">
                    <Star className="w-3 h-3 fill-accent" />
                    {formatRating(item.voteAverage)}
                  </span>
                  <span className="text-white/60">{getYear(releaseDate)}</span>
                </div>
              </div>
            )}
          </div>

          <div className="absolute top-2 left-2 z-10">
              {item.voteAverage ? (
                <span className={cn(
                  "px-1.5 py-0.5 text-[10px] font-bold rounded-full border backdrop-blur-sm",
                  getRatingColor(item.voteAverage)
                )}>
                  {formatRating(item.voteAverage)}
                </span>
              ) : null}
          </div>

          <div className="absolute top-2 right-2 z-10">
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-white/10 backdrop-blur-sm rounded-full text-white/80">
              {item.mediaType === "tv" ? "TV" : item.mediaType === "person" ? "Person" : "Movie"}
            </span>
          </div>

          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsFavorited(!isFavorited); }}
            className={cn(
              "absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100",
              isFavorited ? "bg-neon-pink/20 text-neon-pink" : "bg-black/40 text-white/70 hover:text-white"
            )}
          >
            <Heart className={cn("w-3.5 h-3.5", isFavorited && "fill-neon-pink")} />
          </motion.button>

          {progress !== undefined && progress > 0 && (
            <div className="absolute bottom-0 left-0 right-0 progress-bar rounded-none h-1">
              <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
            </div>
          )}
        </div>

        <div className="mt-2.5 px-1">
          <h3 className="text-sm font-medium text-white/90 truncate group-hover:text-white transition-colors">
            {title}
          </h3>
          <p className="text-xs text-white/40 mt-0.5">
            {getYear(releaseDate)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

export function MovieCardSkeleton({ size = "md" }: { size?: "sm" | "md" | "lg" | "xl" }) {
  const widthMap = { sm: "w-[140px]", md: "w-[160px]", lg: "w-[185px]", xl: "w-[220px]" };
  return (
    <div className={cn("flex-shrink-0 space-y-3", widthMap[size])}>
      <div className="skeleton aspect-[2/3] rounded-xl" />
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-1/2 rounded" />
    </div>
  );
}

export function LandscapeCardSkeleton({ size = "md" }: { size?: "sm" | "md" | "lg" | "xl" }) {
  const widthMap = { sm: "w-[220px]", md: "w-[280px]", lg: "w-[340px]", xl: "w-[400px]" };
  return (
    <div className={cn("flex-shrink-0 space-y-3", widthMap[size])}>
      <div className="skeleton aspect-video rounded-xl" />
      <div className="skeleton h-4 w-2/3 rounded" />
      <div className="skeleton h-3 w-1/3 rounded" />
    </div>
  );
}
