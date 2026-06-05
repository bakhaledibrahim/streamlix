"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { historyApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDate } from "@/lib/utils";
import { Clock, LogIn, Trash2, X, Play, Film, Monitor, RotateCcw } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import type { HistoryEntry as HistoryItem } from "@/types/api";

type FilterType = "all" | "movie" | "tv";
type TimeRange = "today" | "week" | "month" | "all";

export default function HistoryPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<FilterType>("all");
  const [timeRange, setTimeRange] = useState<TimeRange>("all");

  const { data: items, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: () => historyApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => res.data.data || [],
  });

  const clearMutation = useMutation({
    mutationFn: () => historyApi.clear(),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["history"] }); toast.success("History cleared"); },
  });

  const groupedByDate = useMemo(() => {
    if (!items) return [];
    let result = [...items];
    if (activeTab === "movie") result = result.filter((i) => i.mediaType === "movie");
    if (activeTab === "tv") result = result.filter((i) => i.mediaType === "tv");

    if (timeRange === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      result = result.filter((i) => new Date(i.watchedAt) >= today);
    } else if (timeRange === "week") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      result = result.filter((i) => new Date(i.watchedAt) >= weekAgo);
    } else if (timeRange === "month") {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      result = result.filter((i) => new Date(i.watchedAt) >= monthAgo);
    }

    result.sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());

    const groups: { label: string; items: HistoryItem[] }[] = [];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    result.forEach((item) => {
      const d = new Date(item.watchedAt);
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      let label: string;
      if (day.getTime() === today.getTime()) label = "Today";
      else if (day.getTime() === yesterday.getTime()) label = "Yesterday";
      else label = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

      const existing = groups.find((g) => g.label === label);
      if (existing) existing.items.push(item);
      else groups.push({ label, items: [item] });
    });
    return groups;
  }, [items, activeTab, timeRange]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Clock className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see your history</h2>
        <p className="text-white/40 mb-6">Track everything you&apos;ve watched</p>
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
            <Clock className="w-7 h-7 text-primary" />
            History
          </h1>
          <p className="text-white/40">{items?.length || 0} items</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="pill-nav">
            <button onClick={() => setActiveTab("all")} className={cn("pill-nav-item", activeTab === "all" && "pill-nav-item-active")}>All</button>
            <button onClick={() => setActiveTab("movie")} className={cn("pill-nav-item", activeTab === "movie" && "pill-nav-item-active")}>Movies</button>
            <button onClick={() => setActiveTab("tv")} className={cn("pill-nav-item", activeTab === "tv" && "pill-nav-item-active")}>TV Shows</button>
          </div>
          <button
            onClick={() => { if (confirm("Clear all history?")) clearMutation.mutate(); }}
            className="btn-secondary text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {(["today", "week", "month", "all"] as const).map((range) => (
          <button key={range} onClick={() => setTimeRange(range)}
            className={cn("text-xs px-3 py-1.5 rounded-lg transition-colors",
              timeRange === range ? "glass-strong text-white" : "text-white/40 hover:text-white/60"
            )}
          >
            {range === "today" ? "Today" : range === "week" ? "This Week" : range === "month" ? "This Month" : "All Time"}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl">
          <Play className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No viewing history</p>
          <p className="text-white/20 mt-2 mb-6">Start watching to build your history</p>
          <Link href="/discover" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl">Discover Content</Link>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedByDate.map((group) => (
            <div key={group.label}>
              <h3 className="text-sm font-medium text-white/50 mb-3">{group.label}</h3>
              <div className="space-y-1">
                {group.items.map((item, i) => (
                  <motion.div key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                    className="glass rounded-xl p-3 flex items-center gap-4 group hover:bg-white/5 transition-colors"
                  >
                    <div className="w-[72px] h-[44px] rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
{item.mediaPoster ? (
                        <img src={item.mediaPoster} alt={item.mediaTitle || ""} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/20"><Monitor className="w-5 h-5" /></div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                        className="font-medium text-sm hover:text-primary-light transition-colors truncate block"
                      >
                        {item.mediaTitle || "Untitled"}
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-white/30 mt-0.5">
                        <span className="capitalize">{item.mediaType}</span>
                        <span className="text-white/10">|</span>
                        <span>{formatDate(item.watchedAt)}</span>
                        {item.progressSeconds && item.progressSeconds > 0 && item.durationSeconds && (
                          <span className="text-accent flex items-center gap-1">
                            <Play className="w-2.5 h-2.5" />{Math.round((item.progressSeconds / item.durationSeconds) * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
