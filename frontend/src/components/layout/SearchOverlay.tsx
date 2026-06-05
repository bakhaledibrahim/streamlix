"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/services/endpoints";
import { useUIStore } from "@/store/uiStore";
import { useDebounce } from "@/hooks/useDebounce";
import { cn, getImageUrl, getYear } from "@/lib/utils";
import {
  Search,
  X,
  TrendingUp,
  Clock,
  Film,
  Tv,
  User,
  Mic,
  Library,
  Sparkles,
  Compass,
  Flame,
  Bot,
  Image as ImageIcon,
} from "lucide-react";
import Image from "next/image";
import type { MediaItem } from "@/types/api";

const tabs = [
  { id: "all", label: "All", icon: Search },
  { id: "movies", label: "Movies", icon: Film },
  { id: "tv", label: "TV", icon: Tv },
  { id: "people", label: "People", icon: User },
];

const quickActions = [
  { label: "Go to Discover", icon: Compass, href: "/discover" },
  { label: "Go to Trending", icon: Flame, href: "/trending" },
  { label: "AI Assistant", icon: Bot, href: "/ai-assistant" },
];

function getRecentSearches(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem("streamflix-recent-searches");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function addRecentSearch(query: string) {
  try {
    const searches = getRecentSearches().filter((s) => s !== query);
    searches.unshift(query);
    localStorage.setItem("streamflix-recent-searches", JSON.stringify(searches.slice(0, 8)));
  } catch {
    /**/
  }
}

const trendingSearches = ["Dune", "Arcane", "The Batman", "Interstellar", "Stranger Things", "Squid Game", "Oppenheimer", "Barbie"];

export function SearchOverlay() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen } = useUIStore();
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const debouncedQuery = useDebounce(query, 200);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setRecentSearches(getRecentSearches());
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
      setActiveTab("all");
      setSelectedIndex(-1);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    setSelectedIndex(-1);
  }, [debouncedQuery, activeTab]);

  const searchFn = async () => {
    if (debouncedQuery.length < 2) return [];
    switch (activeTab) {
      case "movies": {
        const res = await searchApi.movies(debouncedQuery);
        return (res.data.data?.results || []).slice(0, 10);
      }
      case "tv": {
        const res = await searchApi.tv(debouncedQuery);
        return (res.data.data?.results || []).slice(0, 10);
      }
      case "people": {
        const res = await searchApi.people(debouncedQuery);
        return (res.data.data?.results || []).slice(0, 10);
      }
      default: {
        const res = await searchApi.multi(debouncedQuery);
        return (res.data.data?.results || []).slice(0, 10);
      }
    }
  };

  const { data: results, isLoading } = useQuery({
    queryKey: ["search-overlay", debouncedQuery, activeTab],
    queryFn: searchFn,
    enabled: debouncedQuery.length >= 2,
  });

  const hasQuery = debouncedQuery.length >= 2;
  const items = (results as MediaItem[]) || [];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }
      if (e.key === "Escape" && isSearchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isSearchOpen, setSearchOpen]);

  const handleSelect = useCallback(
    (item: MediaItem) => {
      setSearchOpen(false);
      const path =
        item.mediaType === "movie"
          ? `/movie/${item.id}`
          : item.mediaType === "tv"
            ? `/tv/${item.id}`
            : `/person/${item.id}`;
      router.push(path);
    },
    [router, setSearchOpen]
  );

  const handleSearchSubmit = useCallback(
    (searchQuery: string) => {
      if (!searchQuery.trim()) return;
      addRecentSearch(searchQuery.trim());
      setRecentSearches(getRecentSearches());
      setSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    },
    [router, setSearchOpen]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!hasQuery) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < items.length) {
        handleSelect(items[selectedIndex]);
      } else if (hasQuery) {
        handleSearchSubmit(debouncedQuery);
      }
    }
  };

  useEffect(() => {
    if (selectedIndex >= 0 && resultsContainerRef.current) {
      const el = resultsContainerRef.current.querySelector(`[data-index="${selectedIndex}"]`);
      el?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedIndex]);

  const hasTabItems = items.length > 0;

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.97 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="max-w-2xl mx-auto mt-16 lg:mt-24 px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="glass rounded-3xl overflow-hidden shadow-2xl shadow-primary/5">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-white/5">
                <Search className="w-5 h-5 text-white/40 shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Search movies, TV shows, people..."
                  className="flex-1 bg-transparent text-white placeholder-white/30 text-lg outline-none min-w-0"
                />
                <button className="p-1.5 rounded-full hover:bg-white/10 transition-colors text-white/40 hover:text-white shrink-0">
                  <Mic className="w-5 h-5" />
                </button>
                <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 bg-white/5 rounded text-[10px] text-white/40 shrink-0">
                  <span>⌘</span>K
                </kbd>
                <button
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition-colors shrink-0"
                >
                  <X className="w-5 h-5 text-white/40" />
                </button>
              </div>

              {hasQuery && (
                <div className="flex items-center gap-1 px-4 py-2 border-b border-white/5 overflow-x-auto scrollbar-hide">
                  {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActiveTab = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap",
                          isActiveTab
                            ? "bg-white/15 text-white"
                            : "text-white/40 hover:text-white/70 hover:bg-white/5"
                        )}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <div ref={resultsContainerRef} className="max-h-[55vh] overflow-y-auto p-2">
                {!hasQuery ? (
                  <div className="p-4 space-y-6">
                    {recentSearches.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 text-sm text-white/40 mb-3">
                          <Clock className="w-4 h-4" />
                          Recent Searches
                        </div>
                        <div className="space-y-1">
                          {recentSearches.map((s) => (
                            <button
                              key={s}
                              onClick={() => setQuery(s)}
                              className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-sm text-white/60"
                            >
                              <Clock className="w-4 h-4 shrink-0" />
                              <span className="truncate">{s}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2 text-sm text-white/40 mb-3">
                        <TrendingUp className="w-4 h-4" />
                        Trending Searches
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {trendingSearches.slice(0, 6).map((s) => (
                          <button
                            key={s}
                            onClick={() => setQuery(s)}
                            className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm transition-colors text-white/60 hover:text-white"
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-white/40 mb-3">
                        <Sparkles className="w-4 h-4" />
                        Quick Actions
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {quickActions.map((action) => {
                          const Icon = action.icon;
                          return (
                            <button
                              key={action.label}
                              onClick={() => {
                                setSearchOpen(false);
                                router.push(action.href);
                              }}
                              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70 text-left"
                            >
                              <Icon className="w-4 h-4 shrink-0" />
                              {action.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2 text-sm text-white/40 mb-3">
                        <Library className="w-4 h-4" />
                        Browse
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          onClick={() => {
                            setSearchOpen(false);
                            router.push("/movies");
                          }}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70"
                        >
                          <Film className="w-4 h-4" />
                          Movies
                        </button>
                        <button
                          onClick={() => {
                            setSearchOpen(false);
                            router.push("/tv");
                          }}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70"
                        >
                          <Tv className="w-4 h-4" />
                          TV Series
                        </button>
                        <button
                          onClick={() => {
                            setSearchOpen(false);
                            router.push("/people");
                          }}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70"
                        >
                          <User className="w-4 h-4" />
                          People
                        </button>
                        <button
                          onClick={() => {
                            setSearchOpen(false);
                            router.push("/collections");
                          }}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm text-white/70"
                        >
                          <Library className="w-4 h-4" />
                          Collections
                        </button>
                      </div>
                    </div>
                  </div>
                ) : isLoading ? (
                  <div className="p-4 space-y-2">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                        <div className="w-10 h-14 rounded-lg skeleton shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="skeleton h-4 w-3/4 rounded" />
                          <div className="skeleton h-3 w-1/2 rounded" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : hasTabItems ? (
                  <div className="space-y-1">
                    {items.map((item, index) => (
                      <button
                        key={`${item.mediaType}-${item.id}`}
                        data-index={index}
                        onClick={() => {
                          addRecentSearch(debouncedQuery);
                          handleSelect(item);
                        }}
                        className={cn(
                          "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl transition-colors group text-left",
                          selectedIndex === index ? "bg-white/10" : "hover:bg-white/5"
                        )}
                      >
                        <div className="w-10 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                          {item.posterPath ? (
                            <Image
                              src={getImageUrl(item.posterPath, "w92")}
                              alt={item.title || item.name || ""}
                              width={40}
                              height={56}
                              unoptimized
                              className="w-full h-full object-cover"
                            />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/20">
                            <Search className="w-5 h-5" />
                          </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 text-left">
                          <p className="text-sm font-medium text-white/90 group-hover:text-white transition-colors truncate">
                            {item.title || item.name}
                          </p>
                          <p className="text-xs text-white/40">
                            {item.mediaType === "movie"
                              ? "Movie"
                              : item.mediaType === "tv"
                                ? "TV Series"
                                : "Person"}
                            {(item.releaseDate || item.firstAirDate) && ` · ${getYear(item.releaseDate || item.firstAirDate)}`}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "px-2 py-0.5 text-[10px] font-medium rounded-md shrink-0",
                            item.mediaType === "movie"
                              ? "bg-primary/20 text-primary-light"
                              : item.mediaType === "tv"
                                ? "bg-accent/20 text-accent"
                                : "bg-white/10 text-white/60"
                          )}
                        >
                          {item.mediaType === "movie"
                            ? "Movie"
                            : item.mediaType === "tv"
                              ? "TV"
                              : "Person"}
                        </span>
                      </button>
                    ))}
                    <button
                      onClick={() => handleSearchSubmit(debouncedQuery)}
                      className="w-full px-3 py-3 text-sm text-primary-light text-center hover:bg-white/5 rounded-xl transition-colors"
                    >
                      See all results for &quot;{debouncedQuery}&quot;
                    </button>
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <Search className="w-10 h-10 mx-auto text-white/20 mb-3" />
                    <p className="text-white/40 text-sm">No results found</p>
                    <p className="text-white/20 text-xs mt-1">Try different keywords</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
