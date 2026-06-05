"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { watchlistApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { Bookmark, LogIn, SlidersHorizontal, Trash2, Grid3X3, List, CheckCircle2, Clock, Plus } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import type { WatchlistItem } from "@/types/api";

type FilterType = "all" | "movie" | "tv";
type SortType = "recent" | "title" | "priority";
type ViewMode = "grid" | "list";

export default function WatchlistPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<SortType>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const { data: items, isLoading } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => watchlistApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => res.data.data || [],
  });

  const removeMutation = useMutation({
    mutationFn: (item: WatchlistItem) => item.mediaType === "movie" ? watchlistApi.removeMovie(item.mediaId) : watchlistApi.removeTv(item.mediaId),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["watchlist"] }); toast.success("Removed from watchlist"); },
  });

  const filteredItems = useMemo(() => {
    if (!items) return [];
    let result = [...items];
    if (filterType === "movie") result = result.filter((i) => i.mediaType === "movie");
    if (filterType === "tv") result = result.filter((i) => i.mediaType === "tv");
    if (sortBy === "recent") result.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
    else if (sortBy === "title") result.sort((a, b) => (a.mediaTitle || "").localeCompare(b.mediaTitle || ""));
    return result;
  }, [items, filterType, sortBy]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Bookmark className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see your watchlist</h2>
        <p className="text-white/40 mb-6">Keep track of what you want to watch</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">My Watchlist</h1>
          <p className="text-white/40">{items?.length || 0} items</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="pill-nav">
            <button onClick={() => setFilterType("all")} className={cn("pill-nav-item", filterType === "all" && "pill-nav-item-active")}>All</button>
            <button onClick={() => setFilterType("movie")} className={cn("pill-nav-item", filterType === "movie" && "pill-nav-item-active")}>Movies</button>
            <button onClick={() => setFilterType("tv")} className={cn("pill-nav-item", filterType === "tv" && "pill-nav-item-active")}>TV Shows</button>
          </div>
          <div className="flex items-center gap-1 glass rounded-xl p-1">
            <button onClick={() => setViewMode("grid")} className={cn("p-2 rounded-lg transition-colors", viewMode === "grid" ? "bg-white/10" : "text-white/40 hover:text-white")}><Grid3X3 className="w-4 h-4" /></button>
            <button onClick={() => setViewMode("list")} className={cn("p-2 rounded-lg transition-colors", viewMode === "list" ? "bg-white/10" : "text-white/40 hover:text-white")}><List className="w-4 h-4" /></button>
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortType)} className="glass-select text-sm">
            <option value="recent">Recently Added</option>
            <option value="title">Title</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (<Skeleton key={i} className="aspect-[2/3] rounded-xl" />))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-20">
          <Bookmark className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">Your watchlist is empty</p>
          <p className="text-white/20 mt-2 mb-6">Save movies and shows to watch later</p>
          <Link href="/discover" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl">Discover Content</Link>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {filteredItems.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="group relative"
            >
              <MediaCard item={{
                id: item.mediaId, mediaType: item.mediaType,
                title: item.mediaTitle || "Untitled",
                posterPath: item.mediaPoster, overview: "",
                voteAverage: 0, voteCount: 0, popularity: 0,
              } as any} index={i} />
              <button
                onClick={() => removeMutation.mutate(item)}
                className="absolute top-2 left-2 z-10 w-8 h-8 rounded-full bg-red-500/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredItems.map((item, i) => (
            <motion.div key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
              className="glass rounded-xl p-3 flex items-center gap-4 group hover:bg-white/5 transition-colors"
            >
              <div className="w-12 h-[72px] rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                {item.mediaPoster ? (
                  <img src={item.mediaPoster} alt={item.mediaTitle || ""} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/20"><Bookmark className="w-5 h-5" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{item.mediaTitle || "Untitled"}</p>
                <p className="text-xs text-white/40 mt-0.5 capitalize">{item.mediaType}</p>
              </div>
              <Link href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                className="btn-accent text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                Watch Now
              </Link>
              <button onClick={() => removeMutation.mutate(item)} className="text-red-400 hover:text-red-300 transition-colors p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
