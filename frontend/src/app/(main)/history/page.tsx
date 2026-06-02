"use client";

import { useQuery } from "@tanstack/react-query";
import { historyApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/lib/utils";
import { Clock, LogIn, Play, Trash2 } from "lucide-react";
import Link from "next/link";

export default function HistoryPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  const { data: entries, isLoading } = useQuery({
    queryKey: ["history"],
    queryFn: () => historyApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => res.data.data || [],
  });

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Clock className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see your history</h2>
        <p className="text-white/40 mb-6">Track what you&apos;ve watched</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 space-y-4">
        <Skeleton className="h-8 w-48 mb-8" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Watch History</h1>
          <p className="text-white/40">{entries.length} entries</p>
        </div>
        {entries.length > 0 && (
          <button className="btn-secondary flex items-center gap-2 text-sm">
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-20">
          <Clock className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No viewing history</p>
          <p className="text-white/20 mt-2">Start watching to build your history</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry) => (
            <Link
              key={entry.id}
              href={`/${entry.mediaType === "tv" ? "tv" : "movie"}/${entry.mediaId}`}
              className="flex items-center gap-4 glass rounded-xl p-4 hover:bg-white/5 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{entry.mediaTitle || "Untitled"}</p>
                <div className="flex items-center gap-3 text-sm text-white/40 mt-1">
                  <span className="capitalize">{entry.mediaType}</span>
                  {entry.seasonNumber && <span>S{entry.seasonNumber}</span>}
                  {entry.episodeNumber && <span>E{entry.episodeNumber}</span>}
                  <span>{formatDate(entry.watchedAt)}</span>
                </div>
              </div>
              {!entry.completed && entry.progressSeconds && entry.durationSeconds && (
                <div className="w-32">
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${(entry.progressSeconds / entry.durationSeconds) * 100}%` }} />
                  </div>
                  <p className="text-xs text-white/30 mt-1">
                    {Math.round((entry.progressSeconds / entry.durationSeconds) * 100)}%
                  </p>
                </div>
              )}
              <Play className="w-5 h-5 text-white/20 group-hover:text-accent transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
