"use client";

import { useQuery } from "@tanstack/react-query";
import { recommendationsApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { motion } from "framer-motion";
import { Sparkles, LogIn, Brain, Film, Tv } from "lucide-react";
import { useState } from "react";

const moods = [
  { id: "relax", label: "Relax", emoji: "🧘", color: "from-blue-500/20 to-cyan-500/20" },
  { id: "thriller", label: "Thriller", emoji: "🔪", color: "from-red-500/20 to-orange-500/20" },
  { id: "romance", label: "Romance", emoji: "❤️", color: "from-pink-500/20 to-rose-500/20" },
  { id: "focus", label: "Focus", emoji: "🎯", color: "from-green-500/20 to-emerald-500/20" },
  { id: "binge", label: "Weekend Binge", emoji: "🎬", color: "from-purple-500/20 to-violet-500/20" },
];

export default function RecommendationsPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [activeMood, setActiveMood] = useState("");

  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["recommendations"],
    queryFn: () => recommendationsApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => res.data.data || [],
  });

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Brain className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in for AI recommendations</h2>
        <p className="text-white/40 mb-6">Get personalized content curated just for you</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Sparkles className="w-6 h-6 text-primary-light" />
        <h1 className="text-3xl font-bold">For You</h1>
      </div>
      <p className="text-white/40 mb-8">Your personal AI cinema curator</p>

      {/* Mood selector */}
      <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-4 mb-8">
        {moods.map((mood) => (
          <button
            key={mood.id}
            onClick={() => setActiveMood(mood.id === activeMood ? "" : mood.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-medium transition-all flex-shrink-0 border ${
              activeMood === mood.id
                ? "bg-gradient-to-br border-primary/50 " + mood.color + " text-white"
                : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/10"
            }`}
          >
            <span className="text-lg">{mood.emoji}</span>
            {mood.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
          ))}
        </div>
      ) : recommendations.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
        >
          {recommendations.map((item: any, i: number) => (
            <div key={i} className="relative">
              <MediaCard item={{
                id: item.id,
                mediaType: item.mediaType,
                title: item.title,
                posterPath: item.posterPath,
                backdropPath: item.backdropPath,
                overview: item.overview,
                voteAverage: item.voteAverage,
                voteCount: item.voteCount,
                popularity: item.popularity,
              } as any} index={i} />
              {item.reason && (
                <p className="text-[10px] text-primary-light/60 mt-1 px-1">{item.reason}</p>
              )}
            </div>
          ))}
        </motion.div>
      ) : (
        <div className="text-center py-20">
          <Brain className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No recommendations yet</p>
          <p className="text-white/20 mt-2">Rate and favorite content to get personalized picks</p>
        </div>
      )}
    </div>
  );
}
