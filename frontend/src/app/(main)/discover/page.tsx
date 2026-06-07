"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search, X, SlidersHorizontal, ChevronDown, ChevronUp,
  Smile, Frown, Skull, Heart, Users, Sun, Zap, Rocket,
  Flame, Palette, Filter, RefreshCw, Clock, Globe, MapPin,
  Star, TrendingUp, Film, Tv, ListOrdered, Calendar, Save,
} from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { discoverApi, genresApi, searchApi } from "@/services/endpoints";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { MovieCardSkeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils";
import type { MediaItem, Genre } from "@/types/api";
import toast from "react-hot-toast";

interface DiscoverResponse {
  results: MediaItem[];
  page: number;
  totalPages: number;
  totalResults: number;
}

const MOVIE_SORT = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "primary_release_date.desc", label: "Release Date" },
  { value: "title.asc", label: "Title A-Z" },
  { value: "title.desc", label: "Title Z-A" },
  { value: "revenue.desc", label: "Revenue" },
  { value: "vote_count.desc", label: "Most Voted" },
];

const TV_SORT = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Rating" },
  { value: "first_air_date.desc", label: "First Air Date" },
  { value: "name.asc", label: "Name A-Z" },
  { value: "name.desc", label: "Name Z-A" },
  { value: "vote_count.desc", label: "Most Voted" },
];

const MOODS = [
  { id: "happy", label: "Happy", icon: Smile, params: { with_genres: "35,10751" } },
  { id: "sad", label: "Sad", icon: Frown, params: { with_genres: "18" } },
  { id: "thriller", label: "Thriller", icon: Skull, params: { with_genres: "53,9648" } },
  { id: "romantic", label: "Romantic", icon: Heart, params: { with_genres: "10749" } },
  { id: "family", label: "Family", icon: Users, params: { with_genres: "10751,16" } },
  { id: "weekend", label: "Weekend", icon: Sun, params: {} },
  { id: "mindBlowing", label: "Mind-blowing", icon: Zap, params: { "vote_count.gte": "500" } },
  { id: "sciFi", label: "Sci-Fi", icon: Rocket, params: { with_genres: "878" } },
  { id: "action", label: "Action", icon: Flame, params: { with_genres: "28,12" } },
  { id: "visual", label: "Visual Style", icon: Palette, params: {} },
];

const LANGUAGES = [
  { value: "", label: "All Languages" },
  { value: "en", label: "English" }, { value: "fr", label: "French" },
  { value: "de", label: "German" }, { value: "es", label: "Spanish" },
  { value: "pt", label: "Portuguese" }, { value: "it", label: "Italian" },
  { value: "ja", label: "Japanese" }, { value: "ko", label: "Korean" },
  { value: "zh", label: "Chinese" }, { value: "hi", label: "Hindi" },
  { value: "ar", label: "Arabic" }, { value: "ru", label: "Russian" },
  { value: "tr", label: "Turkish" }, { value: "nl", label: "Dutch" },
];

const COUNTRIES = [
  { value: "", label: "All Countries" },
  { value: "US", label: "United States" }, { value: "GB", label: "United Kingdom" },
  { value: "FR", label: "France" }, { value: "DE", label: "Germany" },
  { value: "IT", label: "Italy" }, { value: "ES", label: "Spain" },
  { value: "JP", label: "Japan" }, { value: "KR", label: "South Korea" },
  { value: "IN", label: "India" }, { value: "CN", label: "China" },
  { value: "HK", label: "Hong Kong" }, { value: "TW", label: "Taiwan" },
  { value: "CA", label: "Canada" }, { value: "AU", label: "Australia" },
  { value: "BR", label: "Brazil" }, { value: "MX", label: "Mexico" },
  { value: "RU", label: "Russia" }, { value: "TR", label: "Turkey" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1900 + 1 }, (_, i) => CURRENT_YEAR - i);

export default function DiscoverPage() {
  const [mediaType, setMediaType] = useState<"movies" | "tv">("movies");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [yearFrom, setYearFrom] = useState<number | "">("");
  const [yearTo, setYearTo] = useState<number | "">("");
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [runtimeMin, setRuntimeMin] = useState<number | "">("");
  const [runtimeMax, setRuntimeMax] = useState<number | "">("");
  const [language, setLanguage] = useState("");
  const [country, setCountry] = useState("");
  const [ratingMin, setRatingMin] = useState<number | "">("");
  const [ratingMax, setRatingMax] = useState<number | "">("");
  const [voteCountMin, setVoteCountMin] = useState<number | "">("");
  const [page, setPage] = useState(1);
  const [allResults, setAllResults] = useState<MediaItem[]>([]);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const sortOptions = mediaType === "movies" ? MOVIE_SORT : TV_SORT;

  useEffect(() => {
    if (!sortOptions.find((o) => o.value === sortBy)) {
      setSortBy("popularity.desc");
    }
  }, [mediaType]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (debouncedSearch) count++;
    if (selectedGenres.length) count++;
    if (yearFrom !== "" || yearTo !== "") count++;
    if (sortBy !== "popularity.desc") count++;
    if (selectedMood) count++;
    if (runtimeMin !== "" || runtimeMax !== "") count++;
    if (language) count++;
    if (country) count++;
    if (ratingMin !== "" || ratingMax !== "") count++;
    if (voteCountMin !== "") count++;
    return count;
  }, [debouncedSearch, selectedGenres, yearFrom, yearTo, sortBy, selectedMood, runtimeMin, runtimeMax, language, country, ratingMin, ratingMax, voteCountMin]);

  const hasActiveFilters = activeFilterCount > 0;

  const { data: genreData } = useQuery({
    queryKey: ["genres", mediaType],
    queryFn: () => (mediaType === "movies" ? genresApi.movies() : genresApi.tv()),
    select: (res) => (res.data.data as { genres: Genre[] })?.genres || [],
  });

  const moodParams = useMemo(() => {
    if (!selectedMood) return {};
    const mood = MOODS.find((m) => m.id === selectedMood);
    const moodP = mood?.params || {};
    const filtered: Record<string, string> = {};
    for (const [k, v] of Object.entries(moodP)) {
      if (k !== "sort_by") filtered[k] = v;
    }
    return filtered;
  }, [selectedMood]);

  const buildParams = useCallback(
    (p: number): Record<string, string> => {
      const params: Record<string, string> = {
        sort_by: sortBy,
        page: String(p),
      };
      if (debouncedSearch) params.query = debouncedSearch;
      if (selectedGenres.length) params.with_genres = selectedGenres.join(",");
      if (mediaType === "tv") {
        if (yearFrom !== "") params["first_air_date.gte"] = `${yearFrom}-01-01`;
        if (yearTo !== "") params["first_air_date.lte"] = `${yearTo}-12-31`;
      } else {
        if (yearFrom !== "") params["primary_release_date.gte"] = `${yearFrom}-01-01`;
        if (yearTo !== "") params["primary_release_date.lte"] = `${yearTo}-12-31`;
      }
      if (runtimeMin !== "") params["with_runtime.gte"] = String(runtimeMin);
      if (runtimeMax !== "") params["with_runtime.lte"] = String(runtimeMax);
      if (language) params.with_original_language = language;
      if (country) params.region = country;
      if (ratingMin !== "") params["vote_average.gte"] = String(ratingMin);
      if (ratingMax !== "") params["vote_average.lte"] = String(ratingMax);
      if (voteCountMin !== "") params["vote_count.gte"] = String(voteCountMin);
      Object.assign(params, moodParams);
      return params;
    },
    [sortBy, debouncedSearch, selectedGenres, yearFrom, yearTo, mediaType, runtimeMin, runtimeMax, language, country, ratingMin, ratingMax, voteCountMin, moodParams]
  );

  const filterKey = useMemo(
    () =>
      JSON.stringify({
        mediaType, sortBy, search: debouncedSearch, genres: selectedGenres,
        yearFrom, yearTo, mood: selectedMood, runtimeMin, runtimeMax,
        language, country, ratingMin, ratingMax, voteCountMin,
      }),
    [mediaType, sortBy, debouncedSearch, selectedGenres, yearFrom, yearTo, selectedMood, runtimeMin, runtimeMax, language, country, ratingMin, ratingMax, voteCountMin]
  );

  useEffect(() => { setPage(1); setAllResults([]); }, [filterKey]);

  const { data: pageData, isFetching, isLoading, isError, error } = useQuery({
    queryKey: ["discover", mediaType, filterKey, page],
    queryFn: () => {
      if (debouncedSearch) {
        return (mediaType === "movies" ? searchApi.movies(debouncedSearch, page) : searchApi.tv(debouncedSearch, page));
      }
      const params = buildParams(page);
      return (mediaType === "movies" ? discoverApi.movies(params) : discoverApi.tv(params));
    },
    select: (res) => res.data.data as DiscoverResponse | undefined,
  });

  useEffect(() => {
    if (!pageData) return;
    setAllResults((prev) => (page === 1 ? pageData.results : [...prev, ...pageData.results]));
  }, [pageData, page]);

  const hasMore = pageData ? pageData.page < pageData.totalPages : false;

  const handleLoadMore = useCallback(() => {
    if (!isFetching && hasMore) setPage((p) => p + 1);
  }, [isFetching, hasMore]);

  const { lastElementRef } = useInfiniteScroll(handleLoadMore, hasMore, isFetching);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) => (prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]));
  };

  const toggleMood = (id: string) => {
    setSelectedMood((prev) => (prev === id ? null : id));
  };

  const clearAll = () => {
    setSearchQuery("");
    setSelectedGenres([]);
    setSelectedMood(null);
    setYearFrom("");
    setYearTo("");
    setSortBy("popularity.desc");
    setRuntimeMin("");
    setRuntimeMax("");
    setLanguage("");
    setCountry("");
    setRatingMin("");
    setRatingMax("");
    setVoteCountMin("");
  };

  const savePreset = () => {
    const preset = {
      mediaType, sortBy, search: debouncedSearch, genres: selectedGenres,
      yearFrom, yearTo, mood: selectedMood, runtimeMin, runtimeMax,
      language, country, ratingMin, ratingMax, voteCountMin,
    };
    try {
      const presets = JSON.parse(localStorage.getItem("streamflix-discover-presets") || "[]");
      presets.unshift({ name: `Filter ${presets.length + 1}`, ...preset });
      localStorage.setItem("streamflix-discover-presets", JSON.stringify(presets.slice(0, 5)));
      toast.success("Filter preset saved");
    } catch { /**/ }
  };

  const renderFilterContent = () => (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="pill-nav">
          <button onClick={() => setMediaType("movies")} className={cn("pill-nav-item flex items-center gap-1.5", mediaType === "movies" && "pill-nav-item-active")}>
            <Film className="w-3.5 h-3.5" /> Movies
          </button>
          <button onClick={() => setMediaType("tv")} className={cn("pill-nav-item flex items-center gap-1.5", mediaType === "tv" && "pill-nav-item-active")}>
            <Tv className="w-3.5 h-3.5" /> TV Series
          </button>
        </div>

        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input type="text" placeholder="Search titles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="input-glass w-full pl-9 pr-8 text-sm" />
          {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/30 hover:text-white"><X className="w-4 h-4" /></button>}
        </div>

        <div className="flex-1 min-w-0 max-w-full overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-1.5 pb-1">
            {genreData?.map((genre: Genre) => (
              <button key={genre.id} onClick={() => toggleGenre(genre.id)} className={cn("chip whitespace-nowrap", selectedGenres.includes(genre.id) && "chip-active")}>
                {genre.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-white/40" />
          <select value={yearFrom} onChange={(e) => setYearFrom(e.target.value ? Number(e.target.value) : "")} className="glass-select text-sm w-28">
            <option value="">From Year</option>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <span className="text-white/20 text-xs">to</span>
          <select value={yearTo} onChange={(e) => setYearTo(e.target.value ? Number(e.target.value) : "")} className="glass-select text-sm w-28">
            <option value="">To Year</option>
            {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <ListOrdered className="w-4 h-4 text-white/40" />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="glass-select text-sm">
            {sortOptions.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>

        <button onClick={() => setShowMoreFilters(!showMoreFilters)} className={cn("btn-secondary text-sm flex items-center gap-1.5 px-4 py-2", showMoreFilters && "bg-white/15")}>
          <Filter className="w-3.5 h-3.5" />
          More Filters
          {activeFilterCount > 0 && <span className="badge badge-primary ml-1">{activeFilterCount}</span>}
          {showMoreFilters ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        <button onClick={savePreset} className="btn-secondary text-sm flex items-center gap-1.5 px-4 py-2">
          <Save className="w-3.5 h-3.5" /> Save Preset
        </button>

        {hasActiveFilters && (
          <button onClick={clearAll} className="text-xs text-white/40 hover:text-white transition-colors flex items-center gap-1">
            <RefreshCw className="w-3 h-3" /> Clear All
          </button>
        )}
      </div>

      <AnimatePresence>
        {showMoreFilters && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <div className="pt-4 border-t border-white/5">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><Clock className="w-3 h-3" /> Runtime Min (min)</label>
                  <input type="number" placeholder="e.g. 60" value={runtimeMin} onChange={(e) => setRuntimeMin(e.target.value ? Number(e.target.value) : "")} className="input-glass w-full text-sm" min={0} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><Clock className="w-3 h-3" /> Runtime Max (min)</label>
                  <input type="number" placeholder="e.g. 180" value={runtimeMax} onChange={(e) => setRuntimeMax(e.target.value ? Number(e.target.value) : "")} className="input-glass w-full text-sm" min={0} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><Globe className="w-3 h-3" /> Language</label>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} className="glass-select w-full text-sm">
                    {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><MapPin className="w-3 h-3" /> Country</label>
                  <select value={country} onChange={(e) => setCountry(e.target.value)} className="glass-select w-full text-sm">
                    {COUNTRIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><Star className="w-3 h-3" /> Rating Min</label>
                  <input type="number" placeholder="e.g. 6" value={ratingMin} onChange={(e) => setRatingMin(e.target.value ? Number(e.target.value) : "")} className="input-glass w-full text-sm" min={0} max={10} step={0.5} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><Star className="w-3 h-3" /> Rating Max</label>
                  <input type="number" placeholder="e.g. 10" value={ratingMax} onChange={(e) => setRatingMax(e.target.value ? Number(e.target.value) : "")} className="input-glass w-full text-sm" min={0} max={10} step={0.5} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-white/40 flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Vote Count Min</label>
                  <input type="number" placeholder="e.g. 100" value={voteCountMin} onChange={(e) => setVoteCountMin(e.target.value ? Number(e.target.value) : "")} className="input-glass w-full text-sm" min={0} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderMoodRow = () => (
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
      {MOODS.map((mood) => {
        const Icon = mood.icon;
        const isActive = selectedMood === mood.id;
        return (
          <button key={mood.id} onClick={() => toggleMood(mood.id)} className={cn(
            "flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all whitespace-nowrap border shrink-0",
            isActive ? "bg-primary/20 border-primary/40 text-primary-light" : "bg-white/[0.04] border-white/[0.06] text-white/50 hover:text-white hover:bg-white/[0.08]"
          )}>
            <Icon className="w-3.5 h-3.5" />
            {mood.label}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen pb-16">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 pt-8 lg:pt-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gradient">Discover</h1>
            <p className="text-white/40 mt-1 text-sm lg:text-base">Find your next favorite</p>
          </div>
          <button onClick={() => setShowMobileFilters(!showMobileFilters)} className="btn-secondary flex items-center gap-2 text-sm lg:hidden">
            <SlidersHorizontal className="w-4 h-4" /> Filters
            {activeFilterCount > 0 && <span className="badge badge-primary">{activeFilterCount}</span>}
          </button>
        </div>

        <div className="sticky top-0 z-30 -mx-4 lg:-mx-8 px-4 lg:px-8 py-3 glass-strong rounded-none lg:rounded-2xl mb-6 space-y-3">
          <div className="hidden lg:block space-y-3">{renderFilterContent()}</div>
          {showMobileFilters && (
            <div className="lg:hidden fixed inset-0 z-50 bg-background/95 backdrop-blur-2xl overflow-y-auto">
              <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold flex items-center gap-2"><Filter className="w-4 h-4" /> Filters {activeFilterCount > 0 && <span className="badge badge-primary">{activeFilterCount} active</span>}</h2>
                  <div className="flex items-center gap-2">
                    {hasActiveFilters && <button onClick={clearAll} className="text-xs text-white/40 hover:text-white flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Clear</button>}
                    <button onClick={() => setShowMobileFilters(false)} className="btn-icon"><X className="w-5 h-5" /></button>
                  </div>
                </div>
                {renderFilterContent()}
                <button onClick={() => setShowMobileFilters(false)} className="btn-primary w-full mt-4">Show Results</button>
              </div>
            </div>
          )}
        </div>

        <div className="mb-6">{renderMoodRow()}</div>

        <div className="min-h-[50vh]">
          {isLoading && allResults.length === 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => <MovieCardSkeleton key={i} />)}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-error/10 flex items-center justify-center mb-4"><X className="w-6 h-6 text-error" /></div>
              <p className="text-lg font-medium text-white/70 mb-1">Something went wrong</p>
              <p className="text-sm text-white/40 mb-6">{(error as Error)?.message || "Failed to fetch results"}</p>
              <button onClick={() => setPage((p) => p + 1)} className="btn-secondary text-sm">Try Again</button>
            </div>
          ) : allResults.length > 0 ? (
            <>
              {hasActiveFilters && (
                <p className="text-sm text-white/30 mb-4">{pageData?.totalResults ?? allResults.length} result{(pageData?.totalResults ?? allResults.length) !== 1 ? "s" : ""}</p>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {allResults.map((item, i) => (
                  <MediaCard key={`${item.id}-${i}`} item={{ ...item, mediaType: mediaType === "movies" ? "movie" : "tv" }} size="lg" index={i} />
                ))}
              </div>
              <div ref={hasMore ? lastElementRef : undefined} className="h-10 mt-4" />
              {isFetching && allResults.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
                  {Array.from({ length: 5 }).map((_, i) => <MovieCardSkeleton key={`skeleton-${i}`} />)}
                </div>
              )}
              {!hasMore && allResults.length > 0 && (
                <p className="text-center text-sm text-white/20 py-8">You&apos;ve reached the end</p>
              )}
            </>
          ) : !hasActiveFilters && !isFetching ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-5"><TrendingUp className="w-8 h-8 text-primary-light" /></div>
              <h2 className="text-xl font-semibold text-white/70 mb-2">Start Exploring</h2>
              <p className="text-sm text-white/40 max-w-md">Use the filters above to find your next favorite movie or TV show. Adjust genres, year, rating, and more.</p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4"><Search className="w-6 h-6 text-white/20" /></div>
              <p className="text-lg font-medium text-white/50 mb-1">No results found</p>
              <p className="text-sm text-white/30 mb-6">Try adjusting your filters</p>
              <button onClick={clearAll} className="btn-secondary text-sm"><RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Clear Filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
