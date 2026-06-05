"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import {
  ChevronLeft, Film, Star, Calendar, TrendingUp,
  ArrowUpDown, Filter, Sparkles, Sword, Zap, Wand,
  Globe,
} from "lucide-react";
import { collectionsApi } from "@/services/endpoints";
import { getImageUrl, getBackdropUrl, formatRating, cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";

type UniverseTheme = {
  id: string;
  primary: string;
  accent: string;
  gradient: string;
  glowColor: string;
  heroGradient: string;
  accentGradient: string;
  icon: React.ReactNode;
  tagline: string;
};

const UNIVERSE_THEMES: Record<string, UniverseTheme> = {
  marvel: {
    id: "marvel", primary: "#e23636", accent: "#f78f3f",
    gradient: "from-red-600/20 via-red-900/10 to-transparent",
    glowColor: "rgba(226,54,54,0.3)",
    heroGradient: "from-[#1a0000] via-[#2a0505]/90 to-transparent",
    accentGradient: "bg-gradient-to-r from-red-500 via-orange-400 to-red-500",
    icon: <Zap className="w-5 h-5" />,
    tagline: "Heroes Assemble",
  },
  dc: {
    id: "dc", primary: "#0476ff", accent: "#ffdf00",
    gradient: "from-blue-600/20 via-blue-900/10 to-transparent",
    glowColor: "rgba(4,118,255,0.3)",
    heroGradient: "from-[#000033] via-[#001144]/90 to-transparent",
    accentGradient: "bg-gradient-to-r from-blue-500 via-yellow-400 to-blue-500",
    icon: <Sword className="w-5 h-5" />,
    tagline: "Legends Never Die",
  },
  starwars: {
    id: "starwars", primary: "#ffd700", accent: "#0057b8",
    gradient: "from-yellow-600/20 via-blue-900/10 to-transparent",
    glowColor: "rgba(255,215,0,0.3)",
    heroGradient: "from-[#000000] via-[#0a0a1a]/90 to-transparent",
    accentGradient: "bg-gradient-to-r from-yellow-500 via-blue-500 to-yellow-500",
    icon: <Globe className="w-5 h-5" />,
    tagline: "A Long Time Ago...",
  },
  harrypotter: {
    id: "harrypotter", primary: "#740001", accent: "#eeba30",
    gradient: "from-red-800/20 via-amber-900/10 to-transparent",
    glowColor: "rgba(116,0,1,0.3)",
    heroGradient: "from-[#1a0002] via-[#2a0104]/90 to-transparent",
    accentGradient: "bg-gradient-to-r from-red-700 via-amber-400 to-red-700",
    icon: <Wand className="w-5 h-5" />,
    tagline: "The Magic Begins",
  },
};

const DEFAULT_THEME: UniverseTheme = {
  id: "default", primary: "#6C5CE7", accent: "#00D2FF",
  gradient: "from-purple-600/20 via-cyan-900/10 to-transparent",
  glowColor: "rgba(108,92,231,0.3)",
  heroGradient: "from-[#0a001a] via-[#0f002a]/90 to-transparent",
  accentGradient: "bg-gradient-to-r from-purple-500 via-cyan-400 to-purple-500",
  icon: <Sparkles className="w-5 h-5" />,
  tagline: "Discover the Collection",
};

function detectTheme(name: string): UniverseTheme {
  const lower = name.toLowerCase();
  if (lower.includes("marvel")) return UNIVERSE_THEMES.marvel;
  if (lower.includes("dc") || lower.includes("detective comics")) return UNIVERSE_THEMES.dc;
  if (lower.includes("star wars")) return UNIVERSE_THEMES.starwars;
  if (lower.includes("harry potter")) return UNIVERSE_THEMES.harrypotter;
  return DEFAULT_THEME;
}

type SortKey = "release_date" | "vote_average" | "title" | "popularity";
type SortDir = "asc" | "desc";

export default function CollectionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [sortKey, setSortKey] = useState<SortKey>("release_date");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["collection", id],
    queryFn: async () => {
      const res = await collectionsApi.getDetails(Number(id));
      return res.data.data;
    },
  });

  const name: string = data?.name || "";
  const theme = detectTheme(name);
  const parts: any[] = useMemo(() => data?.parts || [], [data]);

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const m of parts) {
      if (m.release_date) {
        const y = new Date(m.release_date).getFullYear();
        if (!isNaN(y)) set.add(y);
      }
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [parts]);

  const avgRating = useMemo(() => {
    if (!parts.length) return 0;
    return parts.reduce((s, m) => s + (m.vote_average || 0), 0) / parts.length;
  }, [parts]);

  const totalVotes = useMemo(() => {
    return parts.reduce((s, m) => s + (m.vote_count || 0), 0);
  }, [parts]);

  const yearRange = useMemo(() => {
    if (!years.length) return "";
    return `${years[years.length - 1]} - ${years[0]}`;
  }, [years]);

  const filtered = useMemo(() => {
    let list = [...parts];
    if (yearFilter !== "all") {
      list = list.filter((m) => {
        if (!m.release_date) return false;
        return new Date(m.release_date).getFullYear() === Number(yearFilter);
      });
    }
    list.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "release_date":
          cmp = (a.release_date || "").localeCompare(b.release_date || "");
          break;
        case "vote_average":
          cmp = (a.vote_average || 0) - (b.vote_average || 0);
          break;
        case "title":
          cmp = (a.title || "").localeCompare(b.title || "");
          break;
        case "popularity":
          cmp = (a.popularity || 0) - (b.popularity || 0);
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [parts, sortKey, sortDir, yearFilter]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-24 px-4 lg:px-8">
        <div className="max-w-[1600px] mx-auto">
          <div className="skeleton h-[45vh] w-full rounded-2xl mb-8" />
          <div className="skeleton h-10 w-1/3 rounded-lg mb-4" />
          <div className="skeleton h-6 w-2/3 rounded-lg mb-8" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="skeleton aspect-[2/3] rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <Film className="w-16 h-16 text-white/10 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white/60 mb-2">Collection not found</h1>
          <p className="text-white/40 mb-6">This collection could not be loaded or does not exist.</p>
          <Link href="/collections" className="btn-primary inline-flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" />
            Browse Collections
          </Link>
        </div>
      </div>
    );
  }

  const SortButton = ({ label, value }: { label: string; value: SortKey }) => (
    <button
      onClick={() => {
        if (sortKey === value) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        else { setSortKey(value); setSortDir(value === "release_date" ? "asc" : "desc"); }
      }}
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
        sortKey === value
          ? "text-white shadow-sm"
          : "text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10"
      )}
      style={sortKey === value ? { background: theme.primary, color: "#fff" } : undefined}
    >
      {label}
      {sortKey === value && (
        <ArrowUpDown className={cn("w-3 h-3 transition-transform", sortDir === "desc" && "rotate-180")} />
      )}
    </button>
  );

  return (
    <div className="min-h-screen" style={{ background: "#0A0A0F" }}>
      {/* Immersive Hero */}
      <section className="relative min-h-[50vh] md:min-h-[60vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={getBackdropUrl(data.backdrop_path)}
            alt={name}
            fill
            priority
            className="object-cover scale-105"
          />
          <div className="absolute inset-0" style={{
            background: `linear-gradient(to top, #0A0A0F 0%, ${theme.primary}33 40%, transparent 70%)`,
          }} />
          <div className="absolute inset-0" style={{
            background: `linear-gradient(to right, ${theme.primary}44 0%, transparent 50%, ${theme.primary}22 100%)`,
          }} />
          <div className="absolute inset-0" style={{
            background: `radial-gradient(ellipse at 50% 0%, ${theme.glowColor} 0%, transparent 70%)`,
          }} />
        </div>

        <div className="relative z-10 max-w-[1600px] mx-auto px-4 lg:px-8 pt-32 md:pt-40 pb-12">
          <Link href="/collections" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors mb-6">
            <ChevronLeft className="w-4 h-4" />
            All Collections
          </Link>

          <div className="flex flex-col md:flex-row items-start gap-8">
            {data.poster_path && (
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="relative w-[120px] sm:w-[160px] md:w-[220px] aspect-[2/3] flex-shrink-0 rounded-xl md:rounded-2xl overflow-hidden shadow-2xl -mt-8 md:-mt-12"
                style={{ boxShadow: `0 20px 60px ${theme.glowColor}` }}
              >
                <Image src={getImageUrl(data.poster_path, "w500")} alt={name} fill className="object-cover" />
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-xl md:rounded-2xl" />
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="flex-1 min-w-0"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
                  style={{ background: `${theme.primary}33`, color: theme.accent, border: `1px solid ${theme.primary}44` }}>
                  {theme.icon}
                  {theme.tagline}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black text-white leading-tight">
                {name}
              </h1>
              {data.overview && (
                <p className="text-white/50 mt-4 text-sm md:text-base leading-relaxed max-w-3xl line-clamp-3 md:line-clamp-none">
                  {data.overview}
                </p>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="relative -mt-8 z-20 max-w-[1600px] mx-auto px-4 lg:px-8"
      >
        <div className="rounded-2xl p-5 flex flex-wrap items-center gap-6 md:gap-10 backdrop-blur-xl"
          style={{ background: `${theme.primary}15`, border: `1px solid ${theme.primary}22` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${theme.primary}22` }}>
              <Film className="w-5 h-5" style={{ color: theme.accent }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{parts.length}</p>
              <p className="text-xs text-white/40">{parts.length === 1 ? "Movie" : "Movies"}</p>
            </div>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${theme.primary}22` }}>
              <Star className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{avgRating.toFixed(1)}</p>
              <p className="text-xs text-white/40">Avg Rating</p>
            </div>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${theme.primary}22` }}>
              <TrendingUp className="w-5 h-5" style={{ color: theme.accent }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{totalVotes.toLocaleString()}</p>
              <p className="text-xs text-white/40">Total Votes</p>
            </div>
          </div>
          <div className="w-px h-10 bg-white/10" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${theme.primary}22` }}>
              <Calendar className="w-5 h-5" style={{ color: theme.accent }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-white">{yearRange || "—"}</p>
              <p className="text-xs text-white/40">Years Active</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters & Sort */}
      <section className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-white/80">
            {filtered.length} {filtered.length === 1 ? "movie" : "movies"}
            {yearFilter !== "all" && <span className="text-white/40 text-sm ml-2">({yearFilter})</span>}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white/40 hover:text-white/70 bg-white/5 hover:bg-white/10 transition-all"
            >
              <Filter className="w-3.5 h-3.5" />
              Filter
              {yearFilter !== "all" && <span className="w-1.5 h-1.5 rounded-full" style={{ background: theme.primary }} />}
            </button>
            <div className="flex items-center gap-1 flex-wrap">
              <SortButton label="Release" value="release_date" />
              <SortButton label="Rating" value="vote_average" />
              <SortButton label="Title" value="title" />
              <SortButton label="Popularity" value="popularity" />
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="rounded-xl p-4 flex flex-wrap items-center gap-3" style={{
                background: `${theme.primary}10`,
                border: `1px solid ${theme.primary}20`,
              }}>
                <span className="text-xs text-white/40 font-medium">Year:</span>
                <button
                  onClick={() => setYearFilter("all")}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-medium transition-all",
                    yearFilter === "all" ? "text-white" : "text-white/40 hover:text-white/70 bg-white/5"
                  )}
                  style={yearFilter === "all" ? { background: theme.primary } : undefined}
                >
                  All
                </button>
                {years.map((y) => (
                  <button
                    key={y}
                    onClick={() => setYearFilter(String(y))}
                    className={cn(
                      "px-3 py-1 rounded-lg text-xs font-medium transition-all",
                      yearFilter === String(y) ? "text-white" : "text-white/40 hover:text-white/70 bg-white/5"
                    )}
                    style={yearFilter === String(y) ? { background: theme.primary } : undefined}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Movie Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {filtered.map((movie: any, index: number) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.025 }}
              >
                <Link href={`/movie/${movie.id}`} className="group block">
                  <div
                    className="relative aspect-[2/3] rounded-xl overflow-hidden bg-white/5 mb-2 transition-all duration-300"
                    style={{
                      boxShadow: `0 4px 20px rgba(0,0,0,0.3)`,
                      border: `1px solid rgba(255,255,255,0.06)`,
                    }}
                  >
                    {movie.poster_path ? (
                      <Image
                        src={getImageUrl(movie.poster_path, "w342")}
                        alt={movie.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Film className="w-8 h-8 text-white/10" />
                      </div>
                    )}
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      style={{
                        background: `linear-gradient(to top, ${theme.primary}44 0%, transparent 50%)`,
                      }}
                    />
                    {movie.vote_average > 0 && (
                      <div className="absolute top-2 right-2">
                        <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                          <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                          <span className="text-xs font-medium text-white">{formatRating(movie.vote_average)}</span>
                        </div>
                      </div>
                    )}
                    {movie.vote_count > 1000 && (
                      <div className="absolute top-2 left-2">
                        <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                          <TrendingUp className="w-3 h-3" style={{ color: theme.accent }} />
                        </div>
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-medium text-white/80 group-hover:text-white transition-colors truncate">
                    {movie.title}
                  </h3>
                  <div className="flex items-center justify-between mt-0.5">
                    {movie.release_date ? (
                      <p className="text-xs text-white/40">{new Date(movie.release_date).getFullYear()}</p>
                    ) : (
                      <span />
                    )}
                    {movie.popularity && (
                      <p className="text-[10px] text-white/20">{Math.round(movie.popularity)}</p>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl p-16 text-center">
            <Film className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-white/40">No movies match the selected filter.</p>
            {yearFilter !== "all" && (
              <button onClick={() => setYearFilter("all")} className="text-sm text-accent hover:text-accent-light mt-2 transition-colors">
                Clear filter
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
