"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/services/endpoints";
import { useUIStore } from "@/store/uiStore";
import { useDebounce } from "@/hooks/useDebounce";
import { getImageUrl, getYear } from "@/lib/utils";
import { Search, X, TrendingUp, Clock, Film, Tv, User } from "lucide-react";
import Image from "next/image";

export function SearchOverlay() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen } = useUIStore();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 200);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: results } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => searchApi.multi(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    select: (res) => res.data.data?.results?.slice(0, 12) || [],
  });

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery("");
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isSearchOpen, setSearchOpen]);

  const recentSearches = ["Dune", "Inception", "The Batman", "Arcane"];

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="max-w-2xl mx-auto mt-20 px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="glass rounded-3xl overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-4 border-b border-white/5">
                <Search className="w-5 h-5 text-white/40" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search movies, TV shows, people..."
                  className="flex-1 bg-transparent text-white placeholder-white/30 text-lg outline-none"
                />
                <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-1 bg-white/5 rounded text-xs text-white/40">
                  <span>⌘</span>K
                </kbd>
                <button
                  onClick={() => setSearchOpen(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-white/40" />
                </button>
              </div>

              <div className="max-h-[60vh] overflow-y-auto p-2">
                {debouncedQuery.length < 2 ? (
                  <div className="p-4 space-y-4">
                    <div className="flex items-center gap-2 text-sm text-white/40">
                      <TrendingUp className="w-4 h-4" />
                      Trending Searches
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {recentSearches.map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setQuery(s);
                            setSearchOpen(false);
                            router.push(`/search?q=${encodeURIComponent(s)}`);
                          }}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-full text-sm transition-colors"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-white/40 pt-2">
                      <Clock className="w-4 h-4" />
                      Recent
                    </div>
                    <div className="space-y-1">
                      {recentSearches.map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setQuery(s);
                            router.push(`/search?q=${encodeURIComponent(s)}`);
                          }}
                          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors text-sm text-white/60"
                        >
                          <Clock className="w-4 h-4" />
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : results?.length > 0 ? (
                  <div className="space-y-1">
                    {results.map((item: any) => (
                      <button
                        key={`${item.mediaType}-${item.id}`}
                        onClick={() => {
                          setSearchOpen(false);
                          const path =
                            item.mediaType === "movie"
                              ? `/movie/${item.id}`
                              : item.mediaType === "tv"
                              ? `/tv/${item.id}`
                              : `/person/${item.id}`;
                          router.push(path);
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors group"
                      >
                        <div className="w-10 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                          {item.posterPath && (
                            <Image
                              src={getImageUrl(item.posterPath, "w92")}
                              alt={item.title || item.name}
                              width={40}
                              height={56}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex-1 text-left">
                          <p className="text-sm font-medium text-white/90 group-hover:text-white transition-colors">
                            {item.title || item.name}
                          </p>
                          <p className="text-xs text-white/40">
                            {item.mediaType === "movie" ? "Movie" : item.mediaType === "tv" ? "TV Series" : "Person"}
                            {" · "}
                            {getYear(item.releaseDate || item.firstAirDate) || ""}
                          </p>
                        </div>
                        {item.mediaType === "movie" && <Film className="w-4 h-4 text-white/20" />}
                        {item.mediaType === "tv" && <Tv className="w-4 h-4 text-white/20" />}
                        {item.mediaType === "person" && <User className="w-4 h-4 text-white/20" />}
                      </button>
                    ))}
                    {results.length > 0 && (
                      <button
                        onClick={() => {
                          setSearchOpen(false);
                          router.push(`/search?q=${encodeURIComponent(debouncedQuery)}`);
                        }}
                        className="w-full px-3 py-3 text-sm text-primary-light text-center hover:bg-white/5 rounded-xl transition-colors"
                      >
                        See all results for "{debouncedQuery}"
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center text-white/30">No results found</div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
