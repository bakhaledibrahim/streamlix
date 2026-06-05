"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn, formatDate, getImageUrl } from "@/lib/utils";
import { Heart, MessageCircle, Verified, ChevronDown, ChevronUp, Star } from "lucide-react";
import type { Review } from "@/types/api";

interface ReviewCardProps {
  review: Review;
  userAvatar?: string | null;
  className?: string;
}

function StarRating({ rating }: { rating: number }) {
  const stars = Math.round(rating / 2);
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            "w-3.5 h-3.5",
            i < stars ? "fill-accent text-accent" : "text-white/20"
          )}
        />
      ))}
      <span className="text-xs text-white/40 ml-1">{rating}/10</span>
    </div>
  );
}

export function ReviewCard({ review, userAvatar, className }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(Math.floor(Math.random() * 50));

  const contentLines = review.content.split("\n").length;
  const isLong = contentLines > 3 || review.content.length > 300;

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(prev => liked ? prev - 1 : prev + 1);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn(
        "glass rounded-2xl p-4 sm:p-5 transition-all duration-300 hover:border-white/10",
        className
      )}
    >
      <div className="flex items-start gap-3 mb-3">
        <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-primary/30 to-accent/30">
          {userAvatar ? (
            <Image
              src={getImageUrl(userAvatar, "w185")}
              alt={review.username}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sm font-bold text-white/60">
              {review.username[0].toUpperCase()}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium">{review.username}</span>
            {review.approved && (
              <Verified className="w-3.5 h-3.5 text-accent" />
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <StarRating rating={review.rating} />
            <span className="text-xs text-white/30">•</span>
            <span className="text-xs text-white/30">{formatDate(review.createdAt)}</span>
          </div>
        </div>
      </div>

      <div className={cn(
        "text-sm text-white/70 leading-relaxed",
        !expanded && isLong && "line-clamp-3"
      )}>
        {review.content}
      </div>

      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1 text-xs text-primary-light hover:text-primary-light/80 mt-2 transition-colors"
        >
          {expanded ? (
            <>Show less <ChevronUp className="w-3 h-3" /></>
          ) : (
            <>Read more <ChevronDown className="w-3 h-3" /></>
          )}
        </button>
      )}

      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-white/5">
        <button
          onClick={handleLike}
          className="flex items-center gap-1.5 text-xs text-white/40 hover:text-neon-pink transition-colors"
        >
          <Heart className={cn("w-4 h-4", liked && "fill-neon-pink text-neon-pink")} />
          {likeCount}
        </button>
        <button className="flex items-center gap-1.5 text-xs text-white/40 hover:text-primary-light transition-colors">
          <MessageCircle className="w-4 h-4" />
          {Math.floor(Math.random() * 20)}
        </button>
        {review.flagged && (
          <span className="text-xs text-warning/60 ml-auto">Flagged</span>
        )}
      </div>
    </motion.div>
  );
}

export function ReviewCardSkeleton() {
  return (
    <div className="glass rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-10 h-10 rounded-full" />
        <div className="space-y-2 flex-1">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-3 w-32 rounded" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="skeleton h-3 w-full rounded" />
        <div className="skeleton h-3 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
      </div>
      <div className="flex gap-4">
        <div className="skeleton h-4 w-16 rounded" />
        <div className="skeleton h-4 w-16 rounded" />
      </div>
    </div>
  );
}
