"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { reviewsApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDate, getImageUrl } from "@/lib/utils";
import {
  Quote, LogIn, Star, Edit3, Trash2, ThumbsUp, MessageSquare,
  MoreHorizontal, PenLine, X, Check, Plus, Film,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import toast from "react-hot-toast";
import type { Review } from "@/types/api";

type SortType = "recent" | "rating";
type FilterType = "all" | "movie" | "tv";

export default function ReviewsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<SortType>("recent");

  const { data: reviews, isLoading } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: () => reviewsApi.getMine(),
    enabled: isAuthenticated,
    select: (res) => res.data.data || [],
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => reviewsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews"] });
      toast.success("Review deleted");
    },
  });

  const filteredReviews = useMemo(() => {
    if (!reviews) return [];
    let result = [...reviews];
    if (activeFilter === "movie") result = result.filter((r) => r.mediaType === "movie");
    if (activeFilter === "tv") result = result.filter((r) => r.mediaType === "tv");
    if (sortBy === "recent") result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    else if (sortBy === "rating") result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [reviews, activeFilter, sortBy]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Quote className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see your reviews</h2>
        <p className="text-white/40 mb-6">Share your thoughts on movies and TV shows</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1 flex items-center gap-3">
            <PenLine className="w-7 h-7 text-primary" />
            My Reviews
          </h1>
          <p className="text-white/40">{reviews?.length || 0} reviews</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="pill-nav">
            <button onClick={() => setActiveFilter("all")} className={cn("pill-nav-item", activeFilter === "all" && "pill-nav-item-active")}>All</button>
            <button onClick={() => setActiveFilter("movie")} className={cn("pill-nav-item", activeFilter === "movie" && "pill-nav-item-active")}>Movies</button>
            <button onClick={() => setActiveFilter("tv")} className={cn("pill-nav-item", activeFilter === "tv" && "pill-nav-item-active")}>TV Shows</button>
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortType)} className="glass-select text-sm">
            <option value="recent">Most Recent</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (<Skeleton key={i} className="h-32 w-full rounded-xl" />))}
        </div>
      ) : filteredReviews.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl">
          <Quote className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No reviews yet</p>
          <p className="text-white/20 mt-2 mb-6">Start sharing your thoughts on what you watch</p>
          <Link href="/discover" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl">Discover Content</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReviews.map((review, i) => (
            <motion.div key={review.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="glass-strong rounded-xl p-5"
            >
              <div className="flex items-start gap-4">
                <div className="hidden sm:block w-16 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                  {review.mediaId ? (
                    <div className="w-full h-full flex items-center justify-center text-white/20"><Film className="w-5 h-5" /></div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10 text-xs">No Image</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Link href={`/${review.mediaType}/${review.mediaId}`} className="font-semibold text-primary-light hover:text-accent transition-colors truncate">
                      {"Movie " + review.mediaId}
                    </Link>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star key={s} className={cn("w-3.5 h-3.5", s < review.rating ? "text-yellow-400 fill-yellow-400" : "text-white/10")} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-white/30 mb-2 capitalize">
                    {review.mediaType} &bull; {formatDate(review.createdAt)}
                  </p>
                  <p className="text-sm text-white/70 line-clamp-4">{review.content}</p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-xs text-white/30 flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3" />0
                    </span>
                    <span className="text-xs text-white/30 flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />0
                    </span>
                    <button
                      onClick={() => { if (confirm("Delete this review?")) deleteMutation.mutate(review.id); }}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1 ml-auto"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
