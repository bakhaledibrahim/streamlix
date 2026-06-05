"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import {
  Sparkles, TrendingUp, Film, Monitor, RefreshCw, LogIn,
  ThumbsUp, Zap, Star, Clock, ChevronRight, Wand2,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

interface RecommendationReason {
  id: string;
  title: string;
  reason: string;
  mediaType: "movie" | "tv";
  mediaId: number;
  posterPath: string | null;
  score: number;
}

const RECOMMENDATIONS: RecommendationReason[] = [
  { id: "r1", title: "Dune: Part Two", reason: "Because you watched Dune", mediaType: "movie", mediaId: 1, posterPath: null, score: 98 },
  { id: "r2", title: "The Bear", reason: "Trending in your region", mediaType: "tv", mediaId: 11, posterPath: null, score: 95 },
  { id: "r3", title: "Oppenheimer", reason: "Similar to your watched history", mediaType: "movie", mediaId: 2, posterPath: null, score: 92 },
  { id: "r4", title: "Attack on Titan", reason: "Popular among thriller fans", mediaType: "tv", mediaId: 6, posterPath: null, score: 89 },
  { id: "r5", title: "Poor Things", reason: "Critically acclaimed", mediaType: "movie", mediaId: 3, posterPath: null, score: 87 },
  { id: "r6", title: "Succession", reason: "You rated drama series highly", mediaType: "tv", mediaId: 10, posterPath: null, score: 85 },
  { id: "r7", title: "Interstellar", reason: "Sci-fi fans also watched", mediaType: "movie", mediaId: 4, posterPath: null, score: 84 },
  { id: "r8", title: "Blade Runner 2049", reason: "Based on your genres", mediaType: "movie", mediaId: 5, posterPath: null, score: 82 },
  { id: "r9", title: "The Last of Us", reason: "Popular this week", mediaType: "tv", mediaId: 3, posterPath: null, score: 80 },
  { id: "r10", title: "Inception", reason: "Mind-bending favorites", mediaType: "movie", mediaId: 7, posterPath: null, score: 78 },
  { id: "r11", title: "Spirited Away", reason: "Anime fans recommend", mediaType: "movie", mediaId: 13, posterPath: null, score: 76 },
  { id: "r12", title: "The Matrix", reason: "Classic sci-fi", mediaType: "movie", mediaId: 8, posterPath: null, score: 75 },
  { id: "r13", title: "Hereditary", reason: "Horror genre match", mediaType: "movie", mediaId: 9, posterPath: null, score: 73 },
  { id: "r14", title: "Kill Bill", reason: "Stylish action favorites", mediaType: "movie", mediaId: 12, posterPath: null, score: 71 },
  { id: "r15", title: "Beef", reason: "Limited series fans also like", mediaType: "tv", mediaId: 12, posterPath: null, score: 70 },
];

const REASON_ICONS: Record<string, typeof Sparkles> = {
  "Because you watched": ThumbsUp,
  "Trending": TrendingUp,
  "Similar": Sparkles,
  "Popular": Star,
  "Critically": Star,
  "You rated": Star,
  "Sci-fi": Film,
  "Based": Wand2,
  "mind-bending": Zap,
  "Anime": Film,
  "Classic": Star,
  "Horror": Film,
  "Stylish": Sparkles,
  "Limited": Monitor,
};

export default function RecommendationsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState<"all" | "movie" | "tv">("all");

  const filtered = useMemo(() => {
    if (activeFilter === "all") return RECOMMENDATIONS;
    return RECOMMENDATIONS.filter((r) => r.mediaType === activeFilter);
  }, [activeFilter]);

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Sparkles className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in for recommendations</h2>
        <p className="text-white/40 mb-6">Get personalized suggestions based on your taste</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Sparkles className="w-7 h-7 text-accent" />
              <h1 className="text-3xl font-bold">Recommended For You</h1>
            </div>
            <p className="text-white/40">{filtered.length} personalized recommendations</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="pill-nav">
              <button onClick={() => setActiveFilter("all")} className={cn("pill-nav-item", activeFilter === "all" && "pill-nav-item-active")}>All</button>
              <button onClick={() => setActiveFilter("movie")} className={cn("pill-nav-item", activeFilter === "movie" && "pill-nav-item-active")}>Movies</button>
              <button onClick={() => setActiveFilter("tv")} className={cn("pill-nav-item", activeFilter === "tv" && "pill-nav-item-active")}>TV Shows</button>
            </div>
            <button onClick={() => toast.success("Recommendations refreshed")} className="p-2.5 rounded-xl glass hover:bg-white/10 text-white/40 hover:text-white transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((item, i) => {
            const ReasonIcon = Object.entries(REASON_ICONS).find(([key]) => item.reason.includes(key))?.[1] || Sparkles;
            return (
              <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="glass rounded-xl p-3 flex items-center gap-4 group hover:bg-white/5 transition-colors"
              >
                <div className="w-14 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                  {item.posterPath ? (
                    <img src={item.posterPath} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20">
                      {item.mediaType === "movie" ? <Film className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Link href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                      className="font-medium hover:text-primary-light transition-colors truncate"
                    >
                      {item.title}
                    </Link>
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium",
                      item.score >= 90 ? "bg-accent/20 text-accent" :
                      item.score >= 80 ? "bg-primary/20 text-primary-light" :
                      "bg-white/5 text-white/40"
                    )}>{item.score}%</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-1">
                    <ReasonIcon className="w-3 h-3 text-accent" />
                    <span className="text-xs text-white/40">{item.reason}</span>
                    <span className="text-[10px] text-white/20 ml-auto capitalize">{item.mediaType}</span>
                  </div>
                </div>
                <Link href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                  className="btn-accent text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-all"
                >
                  View <ChevronRight className="w-3 h-3" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}
