"use client";

import { useState, Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/services/endpoints";
import { useDebounce } from "@/hooks/useDebounce";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { MovieCardSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import { Search, Film, Tv, User, Library, Tags, SlidersHorizontal, X, Clock, TrendingUp, ArrowUpDown, Calendar, Star } from "lucide-react";
import type { MediaItem } from "@/types/api";

const tabs = [
  { id: "multi", label: "All", icon: Search },
  { id: "movie", label: "Movies", icon: Film },
  { id: "tv", label: "TV Shows", icon: Tv },
  { id: "person", label: "People", icon: User },
  { id: "collection", label: "Collections", icon: Library },
  { id: "keyword", label: "Keywords", icon: Tags },
];

const sortOptions = [
  { value: "relevance", label: "Relevance" },
  { value: "rating", label: "Rating" },
  { value: "releaseDate", label: "Release Date" },
  { value: "popularity", label: "Popularity" },
];

const trendingSearches = ["Dune", "Arcane", "The Batman", "Interstellar", "Stranger Things", "Squid Game", "Oppenheimer", "Barbie"];

function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem("streamflix-recent-searches") || "[]");
  } catch { return []; }
}

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState("multi");
  const [sortBy, setSortBy] = useState("relevance");
  const [filterYear, setFilterYear] = useState<number | "">("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    setRecentSearches(getRecentSearches());
  }, []);

  const searchFn = async () => {
    if (debouncedQuery.length < 2) return [];
    switch (activeTab) {
      case "movie": {
        const res = await searchApi.movies(debouncedQuery);
        return (res.data as any).data?.results || [];
      }
      case "tv": {
        const res = await searchApi.tv(debouncedQuery);
        return (res.data as any).data?.results || [];
      }
      case "person": {
        const res = await searchApi.people(debouncedQuery);
        return (res.data as any).data?.results || [];
      }
      case "collection": {
        const res = await searchApi.collections(debouncedQuery);
        return (res.data as any).data?.results || [];
      }
      case "keyword": {
        const res = await searchApi.keywords(debouncedQuery);
        return (res.data as any).data?.results || [];
      }
      default: {
        const res = await searchApi.multi(debouncedQuery);
        return (res.data as any).data?.results || [];
      }
    }
  };

  const { data: rawResults, isLoading } = useQuery<any[]>({
    queryKey: ["search-page", debouncedQuery, activeTab],
    queryFn: searchFn,
    enabled: debouncedQuery.length >= 2,
  });

  const results = rawResults || [];

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === "rating") return (b.voteAverage || 0) - (a.voteAverage || 0);
    if (sortBy === "releaseDate") {
      const dateA = new Date(a.releaseDate || a.firstAirDate || 0).getTime();
      const dateB = new Date(b.releaseDate || b.firstAirDate || 0).getTime();
      return dateB - dateA;
    }
    if (sortBy === "popularity") return (b.popularity || 0) - (a.popularity || 0);
    return 0;
  });

  const handleSearch = (val: string) => {
    setQuery(val);
    if (val.trim()) {
      router.push(`/search?q=${encodeURIComponent(val)}`, { scroll: false });
      try {
        const searches = getRecentSearches().filter((s) => s !== val.trim());
        searches.unshift(val.trim());
        localStorage.setItem("streamflix-recent-searches", JSON.stringify(searches.slice(0, 8)));
        setRecentSearches(searches);
      } catch { /**/ }
    }
  };

  const CURRENT_YEAR = new Date().getFullYear();
  const YEARS = Array.from({ length: CURRENT_YEAR - 1900 + 1 }, (_, i) => CURRENT_YEAR - i);

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="max-w-3xl mx-auto mb-8">
        <div className="relative group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-white/30 group-focus-within:text-primary-light transition-colors" />
          <input
            type="text"
            value={query}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search movies, TV shows, people..."
            className="w-full pl-14 pr-14 py-5 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/30 text-xl focus:outline-none focus:border-primary/50 transition-colors"
            autoFocus
          />
          {query && (
            <button onClick={() => { setQuery(""); router.push("/search", { scroll: false }); }} className="absolute right-5 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-white/10 transition-colors">
              <X className="w-5 h-5 text-white/40" />
            </button>
          )}
        </div>

        {!query && recentSearches.length > 0 && (
          <div className="mt-4">
            <div className="flex items-center gap-2 text-xs text-white/40 mb-2">
              <Clock className="w-3 h-3" /> Recent Searches
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.slice(0, 5).map((s) => (
                <button key={s} onClick={() => handleSearch(s)} className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-full text-xs text-white/60 hover:text-white transition-colors">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
        <div className="pill-nav">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("pill-nav-item flex items-center gap-1.5", activeTab === tab.id && "pill-nav-item-active")}>
                <Icon className="w-3.5 h-3.5" /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {debouncedQuery.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-white/40" />
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="glass-select text-sm">
              {sortOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-white/40" />
            <select value={filterYear} onChange={(e) => setFilterYear(e.target.value ? Number(e.target.value) : "")} className="glass-select text-sm">
              <option value="">All Years</option>
              {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        </div>
      )}

      {debouncedQuery.length < 2 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-5">
            <Search className="w-10 h-10 text-white/20" />
          </div>
          <p className="text-xl text-white/30">Type at least 2 characters to search</p>
          {!query && (
            <div className="mt-8">
              <div className="flex items-center justify-center gap-2 text-sm text-white/40 mb-4">
                <TrendingUp className="w-4 h-4" /> Trending Searches
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {trendingSearches.map((s) => (
                  <button key={s} onClick={() => handleSearch(s)} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-white/60 hover:text-white transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : isLoading ? (
        <div>
          <p className="text-sm text-white/30 mb-6 text-center">Searching...</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        </div>
      ) : results.length > 0 ? (
        <>
          <p className="text-sm text-white/40 mb-6 text-center">
            {results.length} result{results.length !== 1 ? "s" : ""} for &quot;{debouncedQuery}&quot;
            {activeTab !== "multi" && ` in ${tabs.find((t) => t.id === activeTab)?.label || activeTab}`}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {sortedResults.map((item: any, i: number) => (
              <MediaCard key={`${item.id}-${i}`} item={item} index={i} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-20">
          <div className="w-20 h-20 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-5">
            <Search className="w-8 h-8 text-white/20" />
          </div>
          <p className="text-xl text-white/50 mb-2">No results found for &quot;{debouncedQuery}&quot;</p>
          <p className="text-sm text-white/30 mb-6">Try different keywords or adjust filters</p>
          <div className="flex flex-wrap justify-center gap-2">
            {trendingSearches.slice(0, 4).map((s) => (
              <button key={s} onClick={() => handleSearch(s)} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm text-white/60 hover:text-white transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="p-8 max-w-[1600px] mx-auto px-4 lg:px-8">
        <div className="skeleton h-20 w-full max-w-3xl mx-auto rounded-2xl mb-8" />
        <div className="skeleton h-10 w-96 mx-auto rounded-full mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={i} />)}
        </div>
      </div>
    }>
      <SearchContent />
    </Suspense>
  );
}
