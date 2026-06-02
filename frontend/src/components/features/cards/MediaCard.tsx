"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { getImageUrl, formatRating, getYear } from "@/lib/utils";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { Play, BookmarkPlus } from "lucide-react";
import type { MediaItem } from "@/types/api";

interface MediaCardProps {
  item: MediaItem;
  index?: number;
}

export function MediaCard({ item, index = 0 }: MediaCardProps) {
  const href = `/${item.mediaType === "tv" ? "tv" : "movie"}/${item.id}`;
  const title = item.title || item.name || "Untitled";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative flex-shrink-0 w-[180px] sm:w-[200px]"
    >
      <Link href={href} className="block">
        <div className="relative aspect-[2/3] rounded-xl overflow-hidden bg-surface group">
          {item.posterPath ? (
            <Image
              src={getImageUrl(item.posterPath, "w342")}
              alt={title}
              fill
              sizes="200px"
              className="object-cover transition-all duration-500 group-hover:scale-110"
              loading="lazy"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-white/20 text-sm">
              No Image
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-3 left-3 right-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-white/30 transition-colors">
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                </span>
                <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center cursor-pointer hover:bg-white/30 transition-colors">
                  <BookmarkPlus className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <RatingCircle rating={item.voteAverage} size="sm" />
                <span className="text-white/70">{getYear(item.releaseDate || item.firstAirDate)}</span>
              </div>
            </div>
          </div>

          {/* Rating badge */}
          <div className="absolute top-2 right-2">
            <RatingCircle rating={item.voteAverage} size="sm" />
          </div>
        </div>

        <div className="mt-2.5 px-1">
          <h3 className="text-sm font-medium text-white/90 truncate group-hover:text-white transition-colors">
            {title}
          </h3>
          <p className="text-xs text-white/40 mt-0.5">
            {item.mediaType === "tv" ? "TV Series" : "Movie"}
            {item.releaseDate && ` · ${getYear(item.releaseDate)}`}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
