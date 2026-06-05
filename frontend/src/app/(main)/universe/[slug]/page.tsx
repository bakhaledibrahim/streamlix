"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import {
  ChevronLeft, Film, Star, Calendar, TrendingUp, Tv,
  ArrowUpDown, Filter, Sparkles, Sword, Zap, Wand,
  Globe, Monitor,
} from "lucide-react";
import { discoverApi, searchApi } from "@/services/endpoints";
import { getImageUrl, getBackdropUrl, formatRating, cn } from "@/lib/utils";

// ─── Universe Keyword/Company IDs ───────────────────────────────────────────
// TMDB keyword IDs:  https://www.themoviedb.org/talk/5a2450bdc3a3684d4300142c

type UniverseConfig = {
  companyIds?: string;        // production company IDs e.g. "420" (Marvel Studios)
  keywordIds?: string;        // keyword IDs (fallback) e.g. "257384" (Godzilla)
  searchQuery?: string;       // title search (final fallback) e.g. "Transformers"
  backdropPlaceholder: string;
};

const UNIVERSE_CONFIGS: Record<string, UniverseConfig> = {
  // Production company approach (most reliable — captures all content by that studio)
  marvel: { companyIds: "420", backdropPlaceholder: "/f9gTFs66pomHaeSgfV3u6aEtaSM.jpg" },
  dc: { companyIds: "429", backdropPlaceholder: "/5P7nA1JHXJxPyAfc8YxOs0CXjLm.jpg" },
  "star-wars": { companyIds: "1", backdropPlaceholder: "/2RSirqZG8SskTkR5DttHJK3DmQ.jpg" },
  "harry-potter": { companyIds: "437", backdropPlaceholder: "/5gJxIV7Bi8gGGnU4CwR5C8GxwHk.jpg" },
  "lord-of-the-rings": { companyIds: "11", backdropPlaceholder: "/6UiLb2NeMIkprd2ypEUVl3el3vD.jpg" },
  "james-bond": { companyIds: "7576", backdropPlaceholder: "/k42UHg6FmFAs1z9KGqYhlYLfH7k.jpg" },
  // Keyword approach (for franchises with good TMDB keyword coverage)
  avatar: { keywordIds: "257384", backdropPlaceholder: "/5OjqqxCZ9yT4twWH0b2e3QTiZnC.jpg" },
  "godzilla-monsterverse": { keywordIds: "257384", backdropPlaceholder: "/u1K8cdBmMJVpPxYIhk5VSSQiqGn.jpg" },
  // Title search approach (fallback — searches by franchise name)
  "star-trek": { searchQuery: "Star Trek", backdropPlaceholder: "/6LWyY9lXLj2Wu7sUTcVtBCPmQMX.jpg" },
  "fast-furious": { searchQuery: "Fast & Furious", backdropPlaceholder: "/A1XBu3CdfxGjcDpi8o2NysvDy0.jpg" },
  "jurassic-park": { searchQuery: "Jurassic", backdropPlaceholder: "/bB42KDhWJx2OFhHCk52qVzLZ5m5.jpg" },
  transformers: { searchQuery: "Transformers", backdropPlaceholder: "/432EvbI5PKYWoxgP0M2pygIP0nH.jpg" },
  "mission-impossible": { searchQuery: "Mission: Impossible", backdropPlaceholder: "/7cD4KPryutbQIQcf3AMog2ExPzd.jpg" },
  "john-wick": { searchQuery: "John Wick", backdropPlaceholder: "/bY2lJYwVj0MZ3EKBfG6CMhiQfLx.jpg" },
  "x-men": { searchQuery: "X-Men", backdropPlaceholder: "/s4IMgW2tDyJ3y8BXYqXZQPkSAXP.jpg" },
  "spider-man": { searchQuery: "Spider-Man", backdropPlaceholder: "/e99WBIH4M9pGgqCzYxm9vqjY9Rz.jpg" },
  batman: { searchQuery: "Batman", backdropPlaceholder: "/btnsVY9FRE7ZWqJQTPqMF8AMcBf.jpg" },
  "indiana-jones": { searchQuery: "Indiana Jones", backdropPlaceholder: "/rzdH4bW1wN2OjoRHdeARw3YRgJN.jpg" },
  "planet-of-the-apes": { searchQuery: "Planet of the Apes", backdropPlaceholder: "/l9N2iXTNOthOmFEEjgh9tE0QgdA.jpg" },
  "hunger-games": { searchQuery: "The Hunger Games", backdropPlaceholder: "/dBMV4HXHQrVz4MLq1yQN4ZYsArG.jpg" },
  "pirates-caribbean": { searchQuery: "Pirates of the Caribbean", backdropPlaceholder: "/tAhCJ2SnaBoa6TrBoeFVRQv6Nj8.jpg" },
  matrix: { searchQuery: "The Matrix", backdropPlaceholder: "/7l3rexPSWlCjCGYVb7Ig8FhTsmr.jpg" },
  terminator: { searchQuery: "Terminator", backdropPlaceholder: "/7Rv3JeGgYYmRR2gKkDIM2E5Yh6A.jpg" },
  "rocky-creed": { searchQuery: "Rocky", backdropPlaceholder: "/1ErzwXkIgqSV5akMT5Vfrc95Erw.jpg" },
};

// ─── Theme system (same as before) ──────────────────────────────────────────

type UniverseTheme = {
  primary: string; accent: string; gradient: string; glowColor: string;
  heroGradient: string; icon: React.ReactNode; tagline: string;
};

const THEMES: Record<string, UniverseTheme> = {
  marvel: {
    primary: "#e23636", accent: "#f78f3f",
    gradient: "from-red-600/20 via-red-900/10 to-transparent",
    glowColor: "rgba(226,54,54,0.3)",
    heroGradient: "from-[#1a0000] via-[#2a0505]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "Heroes Assemble",
  },
  dc: {
    primary: "#0476ff", accent: "#ffdf00",
    gradient: "from-blue-600/20 via-blue-900/10 to-transparent",
    glowColor: "rgba(4,118,255,0.3)",
    heroGradient: "from-[#000033] via-[#001144]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "Legends Never Die",
  },
  "star-wars": {
    primary: "#ffd700", accent: "#0057b8",
    gradient: "from-yellow-600/20 via-blue-900/10 to-transparent",
    glowColor: "rgba(255,215,0,0.3)",
    heroGradient: "from-[#000000] via-[#0a0a1a]/90 to-transparent",
    icon: <Globe className="w-5 h-5" />, tagline: "A Long Time Ago...",
  },
  "harry-potter": {
    primary: "#740001", accent: "#eeba30",
    gradient: "from-red-800/20 via-amber-900/10 to-transparent",
    glowColor: "rgba(116,0,1,0.3)",
    heroGradient: "from-[#1a0002] via-[#2a0104]/90 to-transparent",
    icon: <Wand className="w-5 h-5" />, tagline: "The Magic Begins",
  },
  "lord-of-the-rings": {
    primary: "#8B6914", accent: "#4a8c3f",
    glowColor: "rgba(139,105,20,0.3)",
    heroGradient: "from-[#0a0800] via-[#141004]/90 to-transparent",
    icon: <Sparkles className="w-5 h-5" />, tagline: "One Ring to Rule Them All",
    gradient: "from-yellow-800/20 via-amber-900/10 to-transparent",
  },
  "star-trek": {
    primary: "#003366", accent: "#00b4d8",
    glowColor: "rgba(0,51,102,0.3)",
    heroGradient: "from-[#000a14] via-[#001528]/90 to-transparent",
    icon: <Globe className="w-5 h-5" />, tagline: "To Boldly Go",
    gradient: "from-blue-800/20 via-indigo-900/10 to-transparent",
  },
  "james-bond": {
    primary: "#111", accent: "#d4af37",
    glowColor: "rgba(212,175,55,0.2)",
    heroGradient: "from-[#0a0a0a] via-[#141414]/90 to-transparent",
    icon: <Sparkles className="w-5 h-5" />, tagline: "Licensed to Thrill",
    gradient: "from-gray-800/20 via-amber-900/10 to-transparent",
  },
  "fast-furious": {
    primary: "#ff6b00", accent: "#00bcd4",
    glowColor: "rgba(255,107,0,0.3)",
    heroGradient: "from-[#1a0800] via-[#2a0c00]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "Live Your Life a Quarter Mile at a Time",
    gradient: "from-orange-700/20 via-red-900/10 to-transparent",
  },
  "jurassic-park": {
    primary: "#4a7c3f", accent: "#ff6b35",
    glowColor: "rgba(74,124,63,0.3)",
    heroGradient: "from-[#020d02] via-[#051a05]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "Life Finds a Way",
    gradient: "from-green-800/20 via-emerald-900/10 to-transparent",
  },
  transformers: {
    primary: "#8b0000", accent: "#00bfff",
    glowColor: "rgba(139,0,0,0.3)",
    heroGradient: "from-[#0a0000] via-[#140000]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "More Than Meets the Eye",
    gradient: "from-red-800/20 via-amber-900/10 to-transparent",
  },
  "mission-impossible": {
    primary: "#c41e1e", accent: "#ffd700",
    glowColor: "rgba(196,30,30,0.3)",
    heroGradient: "from-[#0a0000] via-[#140202]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "Your Mission, Should You Choose to Accept It",
    gradient: "from-red-700/20 via-amber-900/10 to-transparent",
  },
  "john-wick": {
    primary: "#0d0d0d", accent: "#ffd700",
    glowColor: "rgba(255,215,0,0.15)",
    heroGradient: "from-[#000000] via-[#050505]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "Don't Set Him Off",
    gradient: "from-gray-900/20 via-amber-900/5 to-transparent",
  },
  "x-men": {
    primary: "#1a237e", accent: "#ff5722",
    glowColor: "rgba(26,35,126,0.3)",
    heroGradient: "from-[#000814] via-[#020c1a]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "Mutants Unleashed",
    gradient: "from-blue-900/20 via-purple-900/10 to-transparent",
  },
  "spider-man": {
    primary: "#c41e1e", accent: "#1976d2",
    glowColor: "rgba(196,30,30,0.3)",
    heroGradient: "from-[#0a0000] via-[#140202]/90 to-transparent",
    icon: <Globe className="w-5 h-5" />, tagline: "With Great Power...",
    gradient: "from-red-700/20 via-blue-900/10 to-transparent",
  },
  batman: {
    primary: "#111", accent: "#ffeb3b",
    glowColor: "rgba(255,235,59,0.15)",
    heroGradient: "from-[#000000] via-[#050505]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "I Am Vengeance",
    gradient: "from-gray-900/20 via-amber-900/5 to-transparent",
  },
  "indiana-jones": {
    primary: "#5d4037", accent: "#d4a017",
    glowColor: "rgba(93,64,55,0.3)",
    heroGradient: "from-[#080502] via-[#0f0802]/90 to-transparent",
    icon: <Globe className="w-5 h-5" />, tagline: "It Belongs in a Museum",
    gradient: "from-amber-900/20 via-yellow-900/10 to-transparent",
  },
  "planet-of-the-apes": {
    primary: "#2e7d32", accent: "#8d6e63",
    glowColor: "rgba(46,125,50,0.3)",
    heroGradient: "from-[#020d02] via-[#051a05]/90 to-transparent",
    icon: <Globe className="w-5 h-5" />, tagline: "Ape Shall Never Kill Ape",
    gradient: "from-green-800/20 via-emerald-900/10 to-transparent",
  },
  avatar: {
    primary: "#00bcd4", accent: "#7c4dff",
    glowColor: "rgba(0,188,212,0.3)",
    heroGradient: "from-[#001014] via-[#001a24]/90 to-transparent",
    icon: <Globe className="w-5 h-5" />, tagline: "I See You",
    gradient: "from-cyan-800/20 via-purple-900/10 to-transparent",
  },
  "hunger-games": {
    primary: "#c62828", accent: "#ffd700",
    glowColor: "rgba(198,40,40,0.3)",
    heroGradient: "from-[#0a0000] via-[#140202]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "May the Odds Be Ever in Your Favor",
    gradient: "from-red-800/20 via-amber-900/10 to-transparent",
  },
  "pirates-caribbean": {
    primary: "#3e2723", accent: "#d4a017",
    glowColor: "rgba(62,39,35,0.3)",
    heroGradient: "from-[#060202] via-[#0c0402]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "Drink Up Me Hearties",
    gradient: "from-yellow-900/20 via-amber-900/10 to-transparent",
  },
  matrix: {
    primary: "#00ff41", accent: "#111",
    glowColor: "rgba(0,255,65,0.15)",
    heroGradient: "from-[#000a02] via-[#021405]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "There Is No Spoon",
    gradient: "from-green-900/20 via-emerald-900/10 to-transparent",
  },
  terminator: {
    primary: "#c62828", accent: "#00bcd4",
    glowColor: "rgba(198,40,40,0.3)",
    heroGradient: "from-[#0a0000] via-[#140202]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "I'll Be Back",
    gradient: "from-red-800/20 via-cyan-900/10 to-transparent",
  },
  "godzilla-monsterverse": {
    primary: "#1a237e", accent: "#ff6f00",
    glowColor: "rgba(26,35,126,0.3)",
    heroGradient: "from-[#000210] via-[#040a1a]/90 to-transparent",
    icon: <Sword className="w-5 h-5" />, tagline: "Long Live the King",
    gradient: "from-blue-900/20 via-orange-900/10 to-transparent",
  },
  "rocky-creed": {
    primary: "#c62828", accent: "#ffd700",
    glowColor: "rgba(198,40,40,0.3)",
    heroGradient: "from-[#0a0000] via-[#140202]/90 to-transparent",
    icon: <Zap className="w-5 h-5" />, tagline: "It Ain't About How Hard You Hit",
    gradient: "from-red-800/20 via-amber-900/10 to-transparent",
  },
};

const DEFAULT_THEME: UniverseTheme = {
  primary: "#6C5CE7", accent: "#00D2FF",
  gradient: "from-purple-600/20 via-cyan-900/10 to-transparent",
  glowColor: "rgba(108,92,231,0.3)",
  heroGradient: "from-[#0a001a] via-[#0f002a]/90 to-transparent",
  icon: <Sparkles className="w-5 h-5" />, tagline: "Explore the Universe",
};

type SortKey = "release_date" | "vote_average" | "title" | "popularity";
type SortDir = "asc" | "desc";
type MediaFilter = "all" | "movie" | "tv";

const UNIVERSE_NAMES: Record<string, string> = {
  marvel: "Marvel Universe",
  dc: "DC Universe",
  "star-wars": "Star Wars",
  "harry-potter": "Harry Potter",
  "lord-of-the-rings": "Lord of the Rings",
  "star-trek": "Star Trek",
  "james-bond": "James Bond",
  "fast-furious": "Fast & Furious",
  "jurassic-park": "Jurassic Park",
  transformers: "Transformers",
  "mission-impossible": "Mission: Impossible",
  "john-wick": "John Wick",
  "x-men": "X-Men",
  "spider-man": "Spider-Man",
  batman: "Batman",
  "indiana-jones": "Indiana Jones",
  "planet-of-the-apes": "Planet of the Apes",
  avatar: "Avatar",
  "hunger-games": "The Hunger Games",
  "pirates-caribbean": "Pirates of the Caribbean",
  matrix: "The Matrix",
  terminator: "The Terminator",
  "godzilla-monsterverse": "MonsterVerse",
  "rocky-creed": "Rocky & Creed",
};

async function fetchPage<T>(
  fetcher: (params: Record<string, string>) => Promise<{ data: { data: { results?: T[] } } }>,
  params: Record<string, string>,
  pages: number
): Promise<T[]> {
  const all: T[] = [];
  for (let p = 1; p <= pages; p++) {
    try {
      const res = await fetcher({ ...params, page: String(p) });
      const results = res.data.data?.results || [];
      all.push(...results);
      if (results.length < 20) break;
    } catch { break; }
  }
  return all;
}

export default function UniversePage() {
  const { slug } = useParams<{ slug: string }>();
  const config = UNIVERSE_CONFIGS[slug];
  const theme = THEMES[slug] || DEFAULT_THEME;
  const displayName = UNIVERSE_NAMES[slug] || slug;

  const [sortKey, setSortKey] = useState<SortKey>("popularity");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>("all");
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["universe", slug],
    queryFn: async () => {
      if (!config) throw new Error("Unknown universe");
      let movies: any[] = [];
      let tv: any[] = [];

      if (config.companyIds || config.keywordIds) {
        const common: Record<string, string> = { sort_by: "popularity.desc" };
        if (config.companyIds) {
          common.with_companies = config.companyIds;
        } else if (config.keywordIds) {
          common.with_keywords = config.keywordIds;
        }
        [movies, tv] = await Promise.all([
          fetchPage(discoverApi.movies, { ...common, page: "1" }, 3),
          fetchPage(discoverApi.tv, { ...common, page: "1" }, 3),
        ]);
      } else if (config.searchQuery) {
        const q = config.searchQuery;
        const [movieRes, tvRes] = await Promise.all([
          searchApi.movies(q, 1),
          searchApi.tv(q, 1),
        ]);
        movies = movieRes.data.data?.results || [];
        tv = tvRes.data.data?.results || [];
      }

      const moviesWithType = movies.map((m: any) => ({ ...m, mediaType: "movie" as const }));
      const tvWithType = tv.map((t: any) => ({ ...t, mediaType: "tv" as const }));
      const combined = [...moviesWithType, ...tvWithType];
      return { items: combined, movieCount: movies.length, tvCount: tv.length };
    },
    enabled: !!config,
  });

  const items = useMemo(() => data?.items || [], [data]);
  const movieCount = data?.movieCount || 0;
  const tvCount = data?.tvCount || 0;

  const heroBackdrop = useMemo(() => {
    if (!items.length) return config?.backdropPlaceholder || null;
    const sorted = [...items].sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0));
    return sorted[0]?.backdropPath || config?.backdropPlaceholder || null;
  }, [items, config]);

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const m of items) {
      const date = m.releaseDate || m.firstAirDate;
      if (date) { const y = new Date(date).getFullYear(); if (!isNaN(y)) set.add(y); }
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [items]);

  const avgRating = useMemo(() => {
    if (!items.length) return 0;
    return items.reduce((s: number, m: any) => s + (m.voteAverage || 0), 0) / items.length;
  }, [items]);

  const totalVotes = useMemo(() => {
    return items.reduce((s: number, m: any) => s + (m.voteCount || 0), 0);
  }, [items]);

  const yearRange = useMemo(() => {
    if (!years.length) return "";
    return `${years[years.length - 1]} - ${years[0]}`;
  }, [years]);

  const filtered = useMemo(() => {
    let list = [...items];
    if (mediaFilter !== "all") list = list.filter((m: any) => m.mediaType === mediaFilter);
    if (yearFilter !== "all") {
      list = list.filter((m: any) => {
        const date = m.releaseDate || m.firstAirDate;
        if (!date) return false;
        return new Date(date).getFullYear() === Number(yearFilter);
      });
    }
    list.sort((a: any, b: any) => {
      let cmp = 0;
      switch (sortKey) {
        case "release_date": {
          const da = a.releaseDate || a.firstAirDate || "";
          const db = b.releaseDate || b.firstAirDate || "";
          cmp = da.localeCompare(db);
          break;
        }
        case "vote_average": cmp = (a.voteAverage || 0) - (b.voteAverage || 0); break;
        case "title": cmp = (a.title || a.name || "").localeCompare(b.title || b.name || ""); break;
        case "popularity": cmp = (a.popularity || 0) - (b.popularity || 0); break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [items, sortKey, sortDir, yearFilter, mediaFilter]);

  const totalItems = useMemo(() => filtered.length, [filtered]);

  // ─── Loading state ──────────────────────────────────────────────────────

  if (!config) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <Globe className="w-16 h-16 text-white/10 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white/60 mb-2">Universe not found</h1>
          <p className="text-white/40 mb-6">The universe &ldquo;{slug}&rdquo; does not exist.</p>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen" style={{ background: "#0A0A0F" }}>
        <div className="skeleton h-[45vh] w-full rounded-none" />
        <div className="max-w-[1600px] mx-auto px-4 lg:px-8 pt-8">
          <div className="skeleton h-10 w-1/3 rounded-lg mb-4" />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} className="skeleton aspect-[2/3] rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <Film className="w-16 h-16 text-white/10 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-white/60 mb-2">Failed to load</h1>
          <p className="text-white/40 mb-6">Could not load {displayName} content.</p>
          <Link href="/" className="btn-primary inline-flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> Go Home
          </Link>
        </div>
      </div>
    );
  }

  // ─── Render ──────────────────────────────────────────────────────────────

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
      style={sortKey === value ? { background: theme.primary } : undefined}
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
      <section className="relative min-h-[45vh] md:min-h-[55vh] overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={getBackdropUrl(heroBackdrop)}
            alt={displayName}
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
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors mb-6">
            <ChevronLeft className="w-4 h-4" /> Home
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
                style={{ background: `${theme.primary}33`, color: theme.accent, border: `1px solid ${theme.primary}44` }}>
                {theme.icon}
                {theme.tagline}
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black text-white leading-tight">
              {displayName}
            </h1>
            <p className="text-white/40 mt-3 text-sm md:text-base max-w-2xl">
              Explore every movie, series, and animation across the {displayName}.
            </p>
          </motion.div>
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
              <p className="text-2xl font-bold text-white">{movieCount + tvCount}</p>
              <p className="text-xs text-white/40">Total Titles</p>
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
          <div className="w-px h-10 bg-white/10" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${theme.primary}22` }}>
              <Monitor className="w-5 h-5" style={{ color: theme.accent }} />
            </div>
            <div>
              <p className="text-xl font-bold text-white">{movieCount}m</p>
              <p className="text-xs text-white/40">{tvCount}s</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters & Sort */}
      <section className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-lg font-semibold text-white/80">
            {totalItems} {totalItems === 1 ? "title" : "titles"}
            {yearFilter !== "all" && <span className="text-white/40 text-sm ml-2">({yearFilter})</span>}
          </h2>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{ background: showFilters ? `${theme.primary}22` : undefined, color: showFilters ? theme.accent : "rgba(255,255,255,0.4)" }}
            >
              <Filter className="w-3.5 h-3.5" />
              Filter
              {(yearFilter !== "all" || mediaFilter !== "all") && (
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: theme.primary }} />
              )}
            </button>
            <div className="flex items-center gap-1 flex-wrap">
              <SortButton label="Popularity" value="popularity" />
              <SortButton label="Rating" value="vote_average" />
              <SortButton label="Release" value="release_date" />
              <SortButton label="Title" value="title" />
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
              <div className="rounded-xl p-4 space-y-4"
                style={{ background: `${theme.primary}10`, border: `1px solid ${theme.primary}20` }}>
                {/* Media Type */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-white/40 font-medium w-16">Type:</span>
                  {([{ v: "all", l: "All" }, { v: "movie", l: "Movies" }, { v: "tv", l: "TV Shows" }] as const).map(({ v, l }) => (
                    <button
                      key={v}
                      onClick={() => setMediaFilter(v)}
                      className={cn("px-3 py-1 rounded-lg text-xs font-medium transition-all", mediaFilter === v ? "text-white" : "text-white/40 hover:text-white/70 bg-white/5")}
                      style={mediaFilter === v ? { background: theme.primary } : undefined}
                    >{l}</button>
                  ))}
                </div>
                {/* Year */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-white/40 font-medium w-16">Year:</span>
                  <button
                    onClick={() => setYearFilter("all")}
                    className={cn("px-3 py-1 rounded-lg text-xs font-medium transition-all", yearFilter === "all" ? "text-white" : "text-white/40 hover:text-white/70 bg-white/5")}
                    style={yearFilter === "all" ? { background: theme.primary } : undefined}
                  >All</button>
                  {years.slice(0, 30).map((y) => (
                    <button
                      key={y}
                      onClick={() => setYearFilter(String(y))}
                      className={cn("px-3 py-1 rounded-lg text-xs font-medium transition-all", yearFilter === String(y) ? "text-white" : "text-white/40 hover:text-white/70 bg-white/5")}
                      style={yearFilter === String(y) ? { background: theme.primary } : undefined}
                    >{y}</button>
                  ))}
                  {years.length > 30 && <span className="text-xs text-white/20">+{years.length - 30} more</span>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
            {filtered.map((item: any, index: number) => {
              const title = item.title || item.name || "Untitled";
              const date = item.releaseDate || item.firstAirDate;
              const poster = item.posterPath;
              const href = item.mediaType === "tv" ? `/tv/${item.id}` : `/movie/${item.id}`;
              return (
                <motion.div
                  key={`${item.mediaType}-${item.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.02 }}
                >
                  <Link href={href} className="group block">
                    <div
                      className="relative aspect-[2/3] rounded-xl overflow-hidden bg-white/5 mb-2 transition-all duration-300"
                      style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.3)", border: "1px solid rgba(255,255,255,0.06)" }}
                    >
                      {poster ? (
                        <Image src={getImageUrl(poster, "w342")} alt={title} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Film className="w-8 h-8 text-white/10" />
                        </div>
                      )}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                        style={{ background: `linear-gradient(to top, ${theme.primary}44 0%, transparent 50%)` }}
                      />
                      {/* Type badge */}
                      <div className="absolute top-2 left-2">
                        <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                          {item.mediaType === "tv" ? (
                            <Tv className="w-3 h-3" style={{ color: theme.accent }} />
                          ) : (
                            <Film className="w-3 h-3" style={{ color: theme.accent }} />
                          )}
                          <span className="text-[10px] font-medium text-white/80 uppercase">
                            {item.mediaType === "tv" ? "TV" : "Movie"}
                          </span>
                        </div>
                      </div>
                      {/* Rating */}
                      {item.voteAverage > 0 && (
                        <div className="absolute top-2 right-2">
                          <div className="flex items-center gap-1 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                            <span className="text-xs font-medium text-white">{formatRating(item.voteAverage)}</span>
                          </div>
                        </div>
                      )}
                    </div>
                    <h3 className="text-sm font-medium text-white/80 group-hover:text-white transition-colors truncate">{title}</h3>
                    <div className="flex items-center justify-between mt-0.5">
                      {date ? <p className="text-xs text-white/40">{new Date(date).getFullYear()}</p> : <span />}
                      {item.popularity && <p className="text-[10px] text-white/20">{Math.round(item.popularity)}</p>}
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="glass rounded-2xl p-16 text-center">
            <Film className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-white/40">No titles match the selected filters.</p>
            {(yearFilter !== "all" || mediaFilter !== "all") && (
              <button onClick={() => { setYearFilter("all"); setMediaFilter("all"); }} className="text-sm text-accent hover:text-accent-light mt-2 transition-colors">
                Clear all filters
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
