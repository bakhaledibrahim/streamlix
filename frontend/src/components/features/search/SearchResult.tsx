"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn, getImageUrl, formatRating, getYear, truncate } from "@/lib/utils";
import { Star, Play, Film, Tv } from "lucide-react";
import type { MediaItem } from "@/types/api";

interface SearchResultProps {
  item: MediaItem;
  matchPercentage?: number;
  index?: number;
  query?: string;
  className?: string;
}

function highlightText(text: string, query?: string): React.ReactNode {
  if (!query || !text) return text;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    regex.test(part)
      ? <span key={i} className="text-primary-light font-medium">{part}</span>
      : part
  );
}

export function SearchResult({ item, matchPercentage, index = 0, query, className }: SearchResultProps) {
  const href = `/${item.mediaType === "tv" ? "tv" : "movie"}/${item.id}`;
  const title = item.title || item.name || "";
  const releaseDate = item.releaseDate || item.firstAirDate || "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className={cn("group", className)}
    >
      <Link href={href} className="flex gap-3 p-3 rounded-2xl glass transition-all duration-300 hover:bg-white/[0.07] hover:border-white/10">
        <div className="relative flex-shrink-0 w-[68px] aspect-[2/3] rounded-lg overflow-hidden bg-surface">
          {item.posterPath ? (
            <Image
              src={getImageUrl(item.posterPath, "w185")}
              alt={title}
              fill
              sizes="68px"
              unoptimized
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-white/20 text-[10px]">
              No Image
            </div>
          )}
          {matchPercentage !== undefined && matchPercentage > 0 && (
            <div className="absolute top-1 right-1">
              <span className={cn(
                "px-1 py-0.5 text-[8px] font-bold rounded",
                matchPercentage >= 80
                  ? "bg-accent/20 text-accent"
                  : matchPercentage >= 50
                    ? "bg-warning/20 text-warning"
                    : "bg-white/10 text-white/60"
              )}>
                {matchPercentage}%
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-center py-0.5">
          <div className="flex items-center gap-1.5 mb-0.5">
            <span className={cn(
              "text-[10px] font-medium px-1.5 py-0.5 rounded-full flex items-center gap-0.5",
              item.mediaType === "tv"
                ? "bg-primary/10 text-primary-light"
                : "bg-accent/10 text-accent"
            )}>
              {item.mediaType === "tv" ? <Tv className="w-2.5 h-2.5" /> : <Film className="w-2.5 h-2.5" />}
              {item.mediaType === "tv" ? "TV" : "Movie"}
            </span>
            <span className="flex items-center gap-0.5 text-[10px] text-accent font-medium">
              <Star className="w-2.5 h-2.5 fill-accent" />
              {formatRating(item.voteAverage)}
            </span>
          </div>

          <h3 className="text-sm font-semibold truncate group-hover:text-primary-light transition-colors">
            {highlightText(title, query)}
          </h3>

          <div className="flex items-center gap-2 text-[11px] text-white/40 mt-0.5">
            <span>{getYear(releaseDate)}</span>
            {item.originalLanguage && (
              <>
                <span>•</span>
                <span className="uppercase">{item.originalLanguage}</span>
              </>
            )}
          </div>

          {item.overview && (
            <p className="text-[11px] text-white/30 mt-1 line-clamp-1 leading-relaxed">
              {query ? highlightText(truncate(item.overview, 120), query) : truncate(item.overview, 120)}
            </p>
          )}
        </div>

        <div className="flex-shrink-0 flex items-center">
          <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 group-hover:bg-primary/20">
            <Play className="w-4 h-4 text-primary-light ml-0.5" />
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function SearchResultSkeleton() {
  return (
    <div className="flex gap-3 p-3 rounded-2xl">
      <div className="skeleton w-[68px] aspect-[2/3] rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2 py-1">
        <div className="skeleton h-3 w-16 rounded" />
        <div className="skeleton h-4 w-48 rounded" />
        <div className="skeleton h-3 w-24 rounded" />
        <div className="skeleton h-3 w-full rounded" />
      </div>
    </div>
  );
}
