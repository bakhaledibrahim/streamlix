"use client";

import { useQuery } from "@tanstack/react-query";
import { historyApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/lib/utils";
import { motion } from "framer-motion";
import { Play, LogIn, Clock, RotateCcw, Film } from "lucide-react";
import Link from "next/link";
import type { HistoryEntry as HistoryItem } from "@/types/api";

function getProgress(item: HistoryItem): number {
  if (item.progressSeconds && item.durationSeconds) {
    return item.progressSeconds / item.durationSeconds;
  }
  return 0;
}

export default function ContinueWatchingPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  const { data: items, isLoading } = useQuery({
    queryKey: ["history", "continue-watching"],
    queryFn: () => historyApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => {
      const data = (res.data.data || []) as HistoryItem[];
      return data
        .filter((item) => {
          const progress = getProgress(item);
          return progress > 0 && progress < 1;
        })
        .sort((a, b) => new Date(b.watchedAt).getTime() - new Date(a.watchedAt).getTime());
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Play className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to continue watching</h2>
        <p className="text-white/40 mb-6">Pick up where you left off</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-3 mb-1">
          <RotateCcw className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold">Continue Watching</h1>
        </div>
        <p className="text-white/40 mb-8">{items?.length || 0} items in progress</p>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
            ))}
          </div>
        ) : !items || items.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <Play className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-xl text-white/30">Nothing in progress</p>
            <p className="text-white/20 mt-2 mb-6">Start watching something new</p>
            <Link href="/discover" className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl">
              Discover Content
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 mb-8">
              {items.slice(0, 6).map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="group relative"
                >
                  <div className="relative rounded-xl overflow-hidden">
                    <MediaCard
                      item={{
                        id: item.mediaId,
                        mediaType: item.mediaType,
                        title: item.mediaTitle || "Untitled",
                        posterPath: item.mediaPoster,
                        overview: "",
                        voteAverage: 0,
                        voteCount: 0,
                        popularity: 0,
                      } as any}
                      index={i}
                    />
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
                      <div
                        className="h-full bg-primary transition-all"
                        style={{ width: `${Math.round(getProgress(item) * 100)}%` }}
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                      <Link
                        href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                        className="btn-accent text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 backdrop-blur-sm"
                      >
                        <Play className="w-3 h-3" /> Resume
                      </Link>
                    </div>
                  </div>
                  <p className="text-xs text-white/50 mt-2 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {Math.round(getProgress(item) * 100)}% complete
                  </p>
                </motion.div>
              ))}
            </div>

            {items.length > 6 && (
              <div className="glass rounded-xl p-5">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" /> All In Progress
                </h3>
                <div className="space-y-2">
                  {items.slice(6).map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.02 }}
                      className="flex items-center gap-3 p-3 rounded-xl glass hover:bg-white/5 transition-colors"
                    >
                      <div className="w-12 h-[68px] rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                        {item.mediaPoster ? (
                          <img src={item.mediaPoster} alt={item.mediaTitle || ""} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/20">
                            <Film className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                          className="font-medium text-sm hover:text-primary-light transition-colors truncate block"
                        >
                          {item.mediaTitle || "Untitled"}
                        </Link>
                        <div className="w-full h-1.5 bg-white/10 rounded-full mt-2 overflow-hidden max-w-[200px]">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${Math.round(getProgress(item) * 100)}%` }}
                          />
                        </div>
                        <p className="text-xs text-white/30 mt-0.5">
                          {Math.round(getProgress(item) * 100)}% - {formatDate(item.watchedAt)}
                        </p>
                      </div>
                      <Link
                        href={`/${item.mediaType === "tv" ? "tv" : "movie"}/${item.mediaId}`}
                        className="btn-accent text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 flex-shrink-0"
                      >
                        <Play className="w-3 h-3" /> Resume
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
