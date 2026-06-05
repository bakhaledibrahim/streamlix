"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { moviesApi } from "@/services/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import { GlassCard } from "@/components/ui/GlassCard";
import { cn, getImageUrl, formatDate, getYear } from "@/lib/utils";
import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { MediaItem } from "@/types/api";

function getDaysUntil(dateStr: string): number {
  const now = new Date();
  const release = new Date(dateStr);
  const diff = release.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

function getMonthLabel(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export default function ComingSoonPage() {
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const { data: items, isLoading } = useQuery({
    queryKey: ["movies", "upcoming"],
    queryFn: () => moviesApi.getUpcoming(),
    select: (res) => (res.data.data?.results as MediaItem[] | undefined) ?? [],
  });

  const monthFilters = useMemo(() => {
    if (!items) return [];
    const months = new Set<string>();
    items.forEach((item) => {
      if (item.releaseDate) months.add(getMonthLabel(item.releaseDate));
    });
    return Array.from(months).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
  }, [items]);

  const filtered = useMemo(() => {
    if (!items) return [];
    if (!selectedMonth) return items;
    return items.filter((item) => item.releaseDate && getMonthLabel(item.releaseDate) === selectedMonth);
  }, [items, selectedMonth]);

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <Skeleton className="h-10 w-56 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {Array.from({ length: 10 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Clock className="w-6 h-6 text-primary-light" />
        <h1 className="text-3xl font-bold">Coming Soon</h1>
      </div>
      <p className="text-white/40 mb-6">Upcoming movie releases</p>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-4 mb-8">
        <button
          onClick={() => setSelectedMonth(null)}
          className={cn("chip whitespace-nowrap", !selectedMonth && "chip-active")}
        >
          All
        </button>
        {monthFilters.map((month) => (
          <button
            key={month}
            onClick={() => setSelectedMonth(month)}
            className={cn("chip whitespace-nowrap", selectedMonth === month && "chip-active")}
          >
            {month}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {filtered.map((item, i) => {
            const days = item.releaseDate ? getDaysUntil(item.releaseDate) : 0;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
              >
                <Link href={`/movie/${item.id}`} className="block group">
                  <GlassCard className="overflow-hidden p-0">
                    <div className="aspect-[2/3] relative bg-white/5">
                      {item.posterPath ? (
                        <Image
                          src={getImageUrl(item.posterPath, "w342")}
                          alt={item.title || ""}
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-white/10 text-sm">No Image</div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-3">
                        <p className="text-xs text-white/60">{item.releaseDate ? formatDate(item.releaseDate) : "TBA"}</p>
                      </div>
                    </div>
                    <div className="p-3 space-y-1">
                      <h3 className="text-sm font-medium text-white/90 truncate group-hover:text-white transition-colors">
                        {item.title}
                      </h3>
                      <span className="badge badge-accent text-[10px]">
                        {days === 0 ? "Releasing today" : `Coming in ${days} days`}
                      </span>
                    </div>
                  </GlassCard>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <Clock className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No upcoming releases</p>
        </div>
      )}
    </div>
  );
}
