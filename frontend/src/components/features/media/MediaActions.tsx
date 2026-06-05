"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Star, Heart, BookmarkPlus, Share2, Film,
  ThumbsUp, ThumbsDown, X, LogIn
} from "lucide-react";

interface MediaActionsProps {
  mediaId: number;
  mediaType: "movie" | "tv";
  isAuthenticated?: boolean;
  initialRating?: number;
  initialFavorite?: boolean;
  initialWatchlist?: boolean;
  onRate?: (rating: number) => void;
  onFavorite?: (favorite: boolean) => void;
  onWatchlist?: (watchlist: boolean) => void;
  onPlayTrailer?: () => void;
  isLoading?: boolean;
  className?: string;
}

export function MediaActions({
  mediaId, mediaType, isAuthenticated = false,
  initialRating = 0, initialFavorite = false, initialWatchlist = false,
  onRate, onFavorite, onWatchlist, onPlayTrailer,
  isLoading, className
}: MediaActionsProps) {
  const [favorite, setFavorite] = useState(initialFavorite);
  const [watchlist, setWatchlist] = useState(initialWatchlist);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [rating, setRating] = useState(initialRating);
  const [hoverRating, setHoverRating] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);

  const handleFavorite = useCallback(() => {
    if (!isAuthenticated) return;
    const next = !favorite;
    setFavorite(next);
    onFavorite?.(next);
  }, [favorite, isAuthenticated, onFavorite]);

  const handleWatchlist = useCallback(() => {
    if (!isAuthenticated) return;
    const next = !watchlist;
    setWatchlist(next);
    onWatchlist?.(next);
  }, [watchlist, isAuthenticated, onWatchlist]);

  const handleRate = useCallback((r: number) => {
    if (!isAuthenticated) return;
    setRating(r);
    onRate?.(r);
    setRatingOpen(false);
  }, [isAuthenticated, onRate]);

  const handleShare = useCallback(() => {
    if (navigator.share) {
      navigator.share({
        title: "StreamFlix",
        url: `/${mediaType}/${mediaId}`,
      });
    } else {
      navigator.clipboard.writeText(`${window.location.origin}/${mediaType}/${mediaId}`);
      setShareOpen(true);
      setTimeout(() => setShareOpen(false), 2000);
    }
  }, [mediaId, mediaType]);

  if (isLoading) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton w-10 h-10 rounded-full" />
        ))}
      </div>
    );
  }

  const actions = [
    {
      key: "rate",
      icon: Star,
      label: "Rate",
      active: rating > 0,
      activeColor: "text-warning",
      onClick: () => isAuthenticated ? setRatingOpen(!ratingOpen) : undefined,
      requireAuth: true,
    },
    {
      key: "favorite",
      icon: Heart,
      label: favorite ? "Favorited" : "Favorite",
      active: favorite,
      activeColor: "text-neon-pink",
      onClick: handleFavorite,
      requireAuth: true,
    },
    {
      key: "watchlist",
      icon: BookmarkPlus,
      label: watchlist ? "In Watchlist" : "Watchlist",
      active: watchlist,
      activeColor: "text-accent",
      onClick: handleWatchlist,
      requireAuth: true,
    },
    {
      key: "share",
      icon: Share2,
      label: "Share",
      active: false,
      activeColor: "text-primary-light",
      onClick: handleShare,
      requireAuth: false,
    },
    {
      key: "trailer",
      icon: Film,
      label: "Trailer",
      active: false,
      activeColor: "text-neon-cyan",
      onClick: onPlayTrailer,
      requireAuth: false,
    },
  ];

  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center gap-1.5">
        {actions.map((action) => {
          const Icon = action.icon;
          const needsAuth = action.requireAuth && !isAuthenticated;
          return (
            <div key={action.key} className="relative group/action">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={needsAuth ? undefined : action.onClick}
                className={cn(
                  "relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200",
                  action.active
                    ? "bg-white/10"
                    : "bg-white/5 hover:bg-white/10",
                  needsAuth && "cursor-pointer"
                )}
              >
                {needsAuth ? (
                  <Link href="/auth/login">
                    <Icon className="w-4.5 h-4.5 text-white/40 hover:text-white transition-colors" />
                  </Link>
                ) : (
                  <Icon className={cn(
                    "w-4.5 h-4.5 transition-colors",
                    action.active ? action.activeColor : "text-white/60 group-hover/action:text-white"
                  )} />
                )}
                {action.active && (
                  <motion.div
                    layoutId={`${action.key}Active`}
                    className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-current"
                    style={{ color: action.activeColor }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
              <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 px-2 py-1 rounded bg-surface border border-white/5 text-[10px] text-white/60 whitespace-nowrap opacity-0 group-hover/action:opacity-100 transition-opacity pointer-events-none">
                {needsAuth ? "Sign in" : action.label}
              </div>
            </div>
          );
        })}
      </div>

      <AnimatePresence>
        {ratingOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute top-14 left-0 glass-strong rounded-2xl p-4 shadow-2xl z-20 min-w-[280px]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium">Rate this</span>
              <button
                onClick={() => setRatingOpen(false)}
                className="text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: 10 }).map((_, i) => {
                const starValue = i + 1;
                const filled = starValue <= (hoverRating || rating);
                return (
                  <motion.button
                    key={i}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.9 }}
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => handleRate(starValue)}
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center transition-all text-xs font-bold",
                      filled
                        ? "bg-warning/20 text-warning"
                        : "bg-white/5 text-white/30 hover:bg-white/10"
                    )}
                  >
                    {starValue}
                  </motion.button>
                );
              })}
            </div>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1 text-xs text-white/40 hover:text-accent transition-colors">
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button className="flex items-center gap-1 text-xs text-white/40 hover:text-error transition-colors">
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </div>
              {hoverRating > 0 && (
                <span className="text-xs text-white/60">
                  {hoverRating}/10
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {shareOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-surface border border-white/5 text-xs text-accent whitespace-nowrap"
          >
            Link copied!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
