"use client";

import { useQuery } from "@tanstack/react-query";
import {
  historyApi, favoritesApi, watchlistApi, ratingsApi, reviewsApi, userApi,
} from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Clock, Film, Tv, MessageSquare, Heart, Zap, Settings, LogIn,
  Star, Bookmark, Quote, Monitor, Trophy, Calendar, ChevronRight,
  Edit3, Check, MapPin, Award,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { BentoGrid } from "@/components/ui/BentoGrid";
import { getImageUrl, formatDate, cn } from "@/lib/utils";
import { format, subDays, startOfWeek } from "date-fns";
import type { HistoryEntry, FavoriteItem, WatchlistItem, Review } from "@/types/api";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

interface Achievement {
  id: string;
  icon: React.ReactNode;
  name: string;
  description: string;
  unlocked: boolean;
  unlockedDate?: string;
}

export default function ProfilePage() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();

  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ["history"],
    queryFn: () => historyApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => (res.data?.data || []) as HistoryEntry[],
  });

  const { data: favorites } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoritesApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => (res.data?.data || []) as FavoriteItem[],
  });

  const { data: watchlist } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => watchlistApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => (res.data?.data || []) as WatchlistItem[],
  });

  const { data: reviews } = useQuery({
    queryKey: ["reviews"],
    queryFn: () => reviewsApi.getMine(),
    enabled: isAuthenticated,
    select: (res) => (res.data?.data || []) as Review[],
  });

  const { data: ratings } = useQuery({
    queryKey: ["ratings"],
    queryFn: () => ratingsApi.getMine(),
    enabled: isAuthenticated,
  });

  const { data: profile } = useQuery({
    queryKey: ["user-profile"],
    queryFn: () => userApi.getProfile(),
    enabled: isAuthenticated,
    select: (res) => res.data?.data,
  });

  const isLoading = historyLoading;

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Trophy className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see your stats</h2>
        <p className="text-white/40 mb-6">Track your viewing habits and achievements</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 space-y-6">
        <div className="flex items-center gap-6 mb-8"><Skeleton className="w-24 h-24 rounded-2xl" /><div className="space-y-3"><Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-32" /><Skeleton className="h-4 w-40" /></div></div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">{Array.from({ length: 5 }).map((_, i) => (<Skeleton key={i} className="h-24 rounded-xl" />))}</div>
        <Skeleton className="h-48 w-full rounded-xl mb-6" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">{Array.from({ length: 8 }).map((_, i) => (<Skeleton key={i} className="h-28 rounded-xl" />))}</div>
      </div>
    );
  }

  const entries = history || [];
  const favoritesList = favorites || [];
  const watchlistItems = watchlist || [];
  const reviewsList = reviews || [];
  const stats = computeStats(entries, favoritesList, watchlistItems, reviewsList);
  const heatmapData = getHeatmapData(entries);
  const achievements = getAchievements(entries, favoritesList, watchlistItems, reviewsList);
  const recentEntries = entries.slice(0, 10);
  const displayUser = profile || user;

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 space-y-8">
      {favoritesList.length > 0 && (
        <div className="relative h-48 rounded-2xl overflow-hidden">
          <Image
            src={getImageUrl(favoritesList[0].mediaPoster, "w1280")}
            alt=""
            fill
            className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/60 to-transparent" />
        </div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="-mt-20 relative z-10">
        <div className="flex flex-col sm:flex-row items-start gap-6 mb-8">
          <div className="relative w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 via-teal-500 to-neon-cyan-500 p-[2px] flex-shrink-0">
            <div className="w-full h-full rounded-2xl bg-[#0B0B0F] flex items-center justify-center overflow-hidden">
              {displayUser?.avatar ? (
                <Image src={getImageUrl(displayUser.avatar, "w185")} alt={displayUser.username} width={96} height={96} className="w-full h-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-white">{displayUser?.username?.[0]?.toUpperCase() || "?"}</span>
              )}
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl lg:text-3xl font-bold">{displayUser?.username || "User"}</h1>
              {displayUser?.emailVerified && <Badge variant="accent" className="flex items-center gap-1"><Check className="w-3 h-3" /> Verified</Badge>}
            </div>
            <p className="text-white/40 text-sm mb-1">{displayUser?.email}</p>
            {displayUser?.createdAt && (
              <p className="text-white/30 text-xs flex items-center gap-1"><Calendar className="w-3 h-3" /> Member since {formatDate(displayUser.createdAt)}</p>
            )}
          </div>
          <Link href="/settings" className="btn-secondary flex items-center gap-2 text-sm shrink-0">
            <Edit3 className="w-4 h-4" /> Edit Profile
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatChip icon={<Clock className="w-4 h-4" />} label="Hours Watched" value={stats.totalHours} />
          <StatChip icon={<Film className="w-4 h-4" />} label="Movies" value={stats.moviesWatched} />
          <StatChip icon={<Tv className="w-4 h-4" />} label="Shows" value={stats.showsWatched} />
          <StatChip icon={<MessageSquare className="w-4 h-4" />} label="Reviews" value={stats.reviewsCount} />
          <StatChip icon={<Bookmark className="w-4 h-4" />} label="Watchlist" value={stats.watchlistCount} />
          <StatChip icon={<Heart className="w-4 h-4" />} label="Favorites" value={favoritesList.length} />
        </div>
      </motion.div>

      {entries.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} className="text-center py-20 glass rounded-2xl">
          <Monitor className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Welcome to your dashboard!</h2>
          <p className="text-white/40">Start watching to see your stats and achievements</p>
        </motion.div>
      ) : (
        <>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }}>
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Viewing Activity</h2>
                <span className="text-sm text-white/40">{stats.activityThisYear} activities this year</span>
              </div>
              <Heatmap data={heatmapData} />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.15 }}>
            <h2 className="text-lg font-semibold mb-4">Statistics</h2>
            <BentoGrid cols={4} className="gap-4">
              <StatCard icon={<Clock className="w-5 h-5 text-purple-400" />} label="Hours Watched" value={`${stats.totalHours}`} subtitle={`${stats.totalEntries} entries`} />
              <StatCard icon={<Film className="w-5 h-5 text-teal-400" />} label="Movies Watched" value={`${stats.moviesWatched}`} subtitle={`${stats.uniqueMovies} unique`} />
              <StatCard icon={<Tv className="w-5 h-5 text-cyan-400" />} label="Series Watched" value={`${stats.showsWatched}`} subtitle={`${stats.uniqueShows} unique`} />
              <StatCard icon={<MessageSquare className="w-5 h-5 text-purple-400" />} label="Reviews Written" value={`${stats.reviewsCount}`} subtitle={`${stats.ratingsCount} ratings`} />
              <StatCard icon={<Heart className="w-5 h-5 text-red-400" />} label="Favorite Genre" value={stats.favoriteGenre} subtitle="Most watched" />
              <StatCard icon={<Star className="w-5 h-5 text-yellow-400" />} label="Avg. Rating" value={stats.avgRating} subtitle="Across all ratings" />
              <div className="bento-card col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center"><Zap className="w-5 h-5 text-purple-400" /></div>
                  <span className="text-sm text-white/60">Completion Rate</span>
                </div>
                <div className="text-2xl font-bold mb-2">{stats.completionRate}%</div>
                <div className="progress-bar"><div className="progress-bar-fill" style={{ width: `${stats.completionRate}%` }} /></div>
              </div>
              <StatCard icon={<Zap className="w-5 h-5 text-yellow-400" />} label="Current Streak" value={`${stats.currentStreak} days`} subtitle={stats.currentStreak > 0 ? "Keep it going!" : "Start watching today"} />
            </BentoGrid>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.2 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Achievements</h2>
              <span className="text-sm text-white/40">{achievements.filter((a) => a.unlocked).length}/{achievements.length} unlocked</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {achievements.map((achievement, i) => (
                <motion.div key={achievement.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3, delay: 0.05 * i }} className={cn("bento-card flex flex-col items-center text-center p-5", !achievement.unlocked && "opacity-40 grayscale")}>
                  <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-3", achievement.unlocked ? "bg-purple-500/20 text-purple-400" : "bg-white/5 text-white/20")}>{achievement.icon}</div>
                  <h3 className="text-sm font-semibold mb-1">{achievement.name}</h3>
                  <p className="text-xs text-white/40 mb-2">{achievement.description}</p>
                  {achievement.unlocked && achievement.unlockedDate ? <span className="text-[10px] text-teal-400/60">{formatDate(achievement.unlockedDate)}</span> : <span className="text-[10px] text-white/20">Locked</span>}
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.25 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recent Activity</h2>
              <Link href="/history" className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors">
                View All <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            {recentEntries.length === 0 ? (
              <div className="glass rounded-2xl p-8 text-center"><p className="text-white/30">No recent activity</p></div>
            ) : (
              <div className="space-y-2">
                {recentEntries.map((entry, i) => (
                  <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, delay: 0.02 * i }}>
                    <Link href={`/${entry.mediaType === "tv" ? "tv" : "movie"}/${entry.mediaId}`} className="flex items-center gap-4 glass rounded-xl p-3 hover:bg-white/5 transition-colors group">
                      <div className="w-12 h-[68px] rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                        {entry.mediaPoster ? (
                          <Image src={getImageUrl(entry.mediaPoster, "w92")} alt={entry.mediaTitle || ""} width={48} height={68} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center"><Film className="w-5 h-5 text-white/20" /></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{entry.mediaTitle || "Untitled"}</p>
                        <div className="flex items-center gap-2 text-xs text-white/40 mt-0.5">
                          <span className={cn("chip", entry.mediaType === "movie" ? "badge-primary" : "badge-accent")}>{entry.mediaType === "tv" ? "TV" : "Movie"}</span>
                          {entry.seasonNumber != null && <span>S{entry.seasonNumber}</span>}
                          {entry.episodeNumber != null && <span>E{entry.episodeNumber}</span>}
                          <span>{formatDate(entry.watchedAt)}</span>
                        </div>
                        {!entry.completed && entry.progressSeconds != null && entry.durationSeconds != null && (
                          <div className="mt-1.5 progress-bar max-w-[120px]"><div className="progress-bar-fill" style={{ width: `${Math.round((entry.progressSeconds / entry.durationSeconds) * 100)}%` }} /></div>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/60 transition-colors" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        <QuickLink href="/watchlist" icon={<Bookmark className="w-4 h-4" />} label="Watchlist" />
        <QuickLink href="/favorites" icon={<Heart className="w-4 h-4" />} label="Favorites" />
        <QuickLink href="/reviews" icon={<MessageSquare className="w-4 h-4" />} label="Reviews" />
        <QuickLink href="/lists" icon={<Quote className="w-4 h-4" />} label="Lists" />
        <QuickLink href="/history" icon={<Clock className="w-4 h-4" />} label="History" />
        <QuickLink href="/recommendations" icon={<Award className="w-4 h-4" />} label="Recommendations" />
      </div>
    </div>
  );
}

function QuickLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <Link href={href} className="glass rounded-xl p-3 flex items-center gap-3 hover:bg-white/5 transition-colors group">
      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">{icon}</div>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}

function StatChip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="glass rounded-xl p-3 flex items-center gap-3">
      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">{icon}</div>
      <div className="min-w-0"><p className="text-lg font-bold">{value}</p><p className="text-xs text-white/40 truncate">{label}</p></div>
    </div>
  );
}

function StatCard({ icon, label, value, subtitle }: { icon: React.ReactNode; label: string; value: string; subtitle?: string }) {
  return (
    <div className="bento-card">
      <div className="flex items-center gap-2 mb-3"><div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">{icon}</div><span className="text-sm text-white/60">{label}</span></div>
      <div className="text-2xl font-bold mb-1">{value}</div>
      {subtitle && <p className="text-xs text-white/30">{subtitle}</p>}
    </div>
  );
}

function Heatmap({ data }: { data: { date: string; count: number }[][] }) {
  const getIntensity = (count: number): string => {
    if (count === 0) return "rgba(108,92,231,0.05)";
    if (count === 1) return "rgba(108,92,231,0.2)";
    if (count <= 2) return "rgba(108,92,231,0.4)";
    if (count <= 4) return "rgba(108,92,231,0.6)";
    if (count <= 7) return "rgba(108,92,231,0.8)";
    return "rgba(108,92,231,0.95)";
  };

  const monthLabels: { label: string; cols: number }[] = [];
  let currentMonth = "";
  let monthColCount = 0;
  if (data.length > 0) {
    for (const week of data) {
      for (const day of week) {
        if (!day.date) continue;
        const month = MONTHS[parseInt(day.date.split("-")[1], 10) - 1];
        if (month !== currentMonth) {
          if (currentMonth && monthColCount > 0) { monthLabels.push({ label: currentMonth, cols: monthColCount }); }
          currentMonth = month;
          monthColCount = 1;
        } else { monthColCount++; }
      }
    }
    if (currentMonth && monthColCount > 0) { monthLabels.push({ label: currentMonth, cols: monthColCount }); }
  }

  return (
    <div className="overflow-x-auto scrollbar-hide">
      <div className="inline-flex flex-col gap-1">
        <div className="flex gap-[3px] ml-8 mb-1">
          {monthLabels.map((m, i) => (
            <div key={i} className="text-[10px] text-white/30 font-medium" style={{ width: `${m.cols * 14 + (m.cols - 1) * 3}px` }}>{m.label}</div>
          ))}
        </div>
        <div className="flex gap-[3px]">
          <div className="flex flex-col gap-[3px] mr-1">
            {DAY_LABELS.map((label, i) => (
              <div key={i} className="h-[14px] text-[10px] text-white/30 leading-[14px] w-7 text-right pr-1">{label}</div>
            ))}
          </div>
          {data.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day, di) => (
                <div key={`${wi}-${di}`} className="heatmap-cell w-[14px] h-[14px] rounded-[3px]" style={{ backgroundColor: getIntensity(day.count) }} title={`${day.date}: ${day.count} activities`} />
              ))}
            </div>
          ))}
        </div>
        <div className="flex items-center gap-1 mt-1 ml-8">
          <span className="text-[10px] text-white/30">Less</span>
          {[0, 1, 3, 5, 8, 10].map((v) => (<div key={v} className="w-[10px] h-[10px] rounded-[2px]" style={{ backgroundColor: getIntensity(v) }} />))}
          <span className="text-[10px] text-white/30">More</span>
        </div>
      </div>
    </div>
  );
}

function computeStats(entries: HistoryEntry[], favorites: FavoriteItem[], watchlist: WatchlistItem[], reviews: Review[]) {
  const totalEntries = entries.length;
  const uniqueMovies = new Set(entries.filter((e) => e.mediaType === "movie").map((e) => e.mediaId)).size;
  const uniqueShows = new Set(entries.filter((e) => e.mediaType === "tv").map((e) => e.mediaId)).size;
  const now = new Date();
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const totalSeconds = entries.reduce((sum, e) => sum + (e.durationSeconds || 0), 0);
  const totalHours = Math.round((totalSeconds / 3600) * 10) / 10;
  const completed = entries.filter((e) => e.completed).length;
  const completionRate = totalEntries > 0 ? Math.round((completed / totalEntries) * 100) : 0;
  const activityThisYear = entries.filter((e) => { const d = new Date(e.watchedAt); return d >= yearStart && d <= now; }).length;
  const streak = computeStreak(entries);
  const genreFreq: Record<string, number> = {};
  entries.forEach((e) => { genreFreq[e.mediaType === "tv" ? "TV Series" : "Movies"] = (genreFreq[e.mediaType === "tv" ? "TV Series" : "Movies"] || 0) + 1; });
  const favoriteGenre = Object.entries(genreFreq).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
  return { totalEntries, moviesWatched: entries.filter((e) => e.mediaType === "movie").length, showsWatched: entries.filter((e) => e.mediaType === "tv").length, uniqueMovies, uniqueShows, totalHours, completionRate, activityThisYear, currentStreak: streak, reviewsCount: reviews.length, ratingsCount: 0, watchlistCount: watchlist.length, favoriteGenre, avgRating: "N/A" };
}

function computeStreak(entries: HistoryEntry[]): number {
  if (entries.length === 0) return 0;
  const dates = [...new Set(entries.map((e) => e.watchedAt.split("T")[0]))].sort().reverse();
  if (dates.length === 0) return 0;
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let checkDate = new Date(today);
  for (const dateStr of dates) {
    const d = new Date(dateStr + "T00:00:00");
    const diff = Math.round((checkDate.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diff === 0 || diff === 1) { streak++; checkDate = d; }
    else if (diff > 1) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      if (d.getTime() === yesterday.getTime() || d.getTime() === today.getTime()) { streak = 1; checkDate = d; } else break;
    }
  }
  return streak;
}

function getHeatmapData(entries: HistoryEntry[]): { date: string; count: number }[][] {
  const counts: Record<string, number> = {};
  entries.forEach((e) => { const date = e.watchedAt.split("T")[0]; counts[date] = (counts[date] || 0) + 1; });
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const endDate = startOfWeek(today, { weekStartsOn: 1 });
  const weeks: { date: string; count: number }[][] = [];
  for (let w = 0; w < 52; w++) {
    const week: { date: string; count: number }[] = [];
    for (let d = 0; d < 7; d++) {
      const dayDate = subDays(endDate, 52 * 7 - (w * 7 + d) - 1);
      week.push({ date: format(dayDate, "yyyy-MM-dd"), count: counts[format(dayDate, "yyyy-MM-dd")] || 0 });
    }
    weeks.push(week);
  }
  return weeks;
}

function getAchievements(entries: HistoryEntry[], favorites: FavoriteItem[], watchlist: WatchlistItem[], reviews: Review[]): Achievement[] {
  const moviesWatched = entries.filter((e) => e.mediaType === "movie").length;
  const episodesWatched = entries.filter((e) => e.mediaType === "tv").length;
  const dayCounts: Record<string, number> = {};
  entries.forEach((e) => { const date = e.watchedAt.split("T")[0]; dayCounts[date] = (dayCounts[date] || 0) + 1; });
  const bingeDay = Object.values(dayCounts).some((c) => c >= 5);
  const sortedEntries = [...entries].sort((a, b) => new Date(a.watchedAt).getTime() - new Date(b.watchedAt).getTime());
  const firstWatchDate = sortedEntries[0]?.watchedAt;
  return [
    { id: "first-watch", icon: <PlayIcon />, name: "First Watch", description: "Watch your first movie", unlocked: entries.length > 0, unlockedDate: firstWatchDate },
    { id: "binge-master", icon: <BingeIcon />, name: "Binge Master", description: "Watch 5 episodes in one day", unlocked: bingeDay },
    { id: "critic", icon: <MessageSquare className="w-6 h-6" />, name: "Critic", description: "Write 5 reviews", unlocked: reviews.length >= 5 },
    { id: "collector", icon: <Bookmark className="w-6 h-6" />, name: "Collector", description: "Add 20 items to watchlist", unlocked: watchlist.length >= 20 },
    { id: "movie-buff", icon: <Film className="w-6 h-6" />, name: "Movie Buff", description: "Watch 50 movies", unlocked: moviesWatched >= 50 },
    { id: "tv-addict", icon: <Tv className="w-6 h-6" />, name: "TV Addict", description: "Watch 100 episodes", unlocked: episodesWatched >= 100 },
    { id: "collector-10", icon: <Heart className="w-6 h-6" />, name: "Favorites Curator", description: "Save 10 favorites", unlocked: favorites.length >= 10 },
    { id: "streak-7", icon: <Zap className="w-6 h-6" />, name: "Week Streak", description: "Watch for 7 consecutive days", unlocked: computeStreak(entries) >= 7 },
  ];
}

function PlayIcon() { return (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3" /></svg>); }

function BingeIcon() { return (<svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>); }
