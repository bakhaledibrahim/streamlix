"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { searchApi } from "@/services/endpoints";
import { useDebounce } from "@/hooks/useDebounce";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Search, Filter } from "lucide-react";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, 300);

  const { data, isLoading } = useQuery({
    queryKey: ["search", debouncedQuery],
    queryFn: () => searchApi.multi(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
    select: (res) => res.data.data,
  });

  const results = data?.results || [];

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="max-w-2xl mx-auto mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              router.push(`/search?q=${encodeURIComponent(e.target.value)}`, { scroll: false });
            }}
            placeholder="Search movies, TV shows, people..."
            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder-white/30 text-lg focus:outline-none focus:border-primary/50 transition-colors"
            autoFocus
          />
        </div>
      </div>

      {debouncedQuery.length < 2 ? (
        <div className="text-center py-20 text-white/30">
          <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-xl">Type at least 2 characters to search</p>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
          ))}
        </div>
      ) : results.length > 0 ? (
        <>
          <p className="text-sm text-white/40 mb-6">{results.length} results for "{debouncedQuery}"</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {results.map((item: any, i: number) => (
              <MediaCard key={`${item.id}-${i}`} item={item} index={i} />
            ))}
          </div>
        </>
      ) : (
        <div className="text-center py-20 text-white/30">
          <p className="text-xl">No results found for "{debouncedQuery}"</p>
          <p className="mt-2">Try different keywords</p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8"><Skeleton className="h-16 w-full rounded-2xl" /></div>}>
      <SearchContent />
    </Suspense>
  );
}
