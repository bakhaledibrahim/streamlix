"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play, Star, Calendar, Clock, ChevronDown, Sparkles } from "lucide-react";
import { tvApi } from "@/services/endpoints";
import { getImageUrl, getYear, formatDate, formatRuntime, cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/Skeleton";

interface Episode {
  id: number;
  name: string;
  overview: string;
  stillPath: string | null;
  airDate: string;
  episodeNumber: number;
  seasonNumber: number;
  voteAverage: number;
  voteCount: number;
  runtime: number | null;
}

interface Season {
  seasonNumber: number;
  name: string;
  overview: string;
  airDate: string;
  episodeCount: number;
  posterPath: string | null;
  voteAverage: number;
}

interface SeasonEpisodeBrowserProps {
  tvId: number;
  seasons: Season[];
}

function EpisodeCardSkeleton() {
  return (
    <div className="flex gap-3 p-3 rounded-xl bg-white/5">
      <Skeleton className="w-36 aspect-video rounded-lg flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

export function SeasonEpisodeBrowser({ tvId, seasons }: SeasonEpisodeBrowserProps) {
  const validSeasons = useMemo(
    () => seasons.filter((s) => s.seasonNumber > 0 && s.episodeCount > 0)
      .sort((a, b) => a.seasonNumber - b.seasonNumber),
    [seasons]
  );

  const [selectedSeason, setSelectedSeason] = useState<number>(
    validSeasons.length > 0 ? validSeasons[validSeasons.length - 1].seasonNumber : 0
  );

  const { data: episodes, isLoading } = useQuery({
    queryKey: ["tv", tvId, "season", selectedSeason],
    queryFn: () => tvApi.getSeason(tvId, selectedSeason),
    select: (res) => {
      const raw = res.data.data as Record<string, any> | undefined;
      if (!raw?.episodes) return undefined;
      return (raw.episodes as any[]).map((ep: any) => ({
        id: ep.id,
        name: ep.name,
        overview: ep.overview || "",
        stillPath: ep.still_path || null,
        airDate: ep.air_date || "",
        episodeNumber: ep.episode_number,
        seasonNumber: ep.season_number,
        voteAverage: ep.vote_average || 0,
        voteCount: ep.vote_count || 0,
        runtime: ep.runtime || null,
      })) as Episode[];
    },
    enabled: selectedSeason > 0,
  });

  const currentSeason = validSeasons.find((s) => s.seasonNumber === selectedSeason);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5 mb-2">
        <Sparkles className="w-5 h-5 text-accent" />
        <h2 className="text-xl font-semibold">Episodes</h2>
      </div>

      {validSeasons.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-1 px-1">
          {validSeasons.map((s) => (
            <button
              key={s.seasonNumber}
              onClick={() => setSelectedSeason(s.seasonNumber)}
              className={cn(
                "relative flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200",
                selectedSeason === s.seasonNumber
                  ? "bg-accent text-white shadow-lg shadow-accent/25"
                  : "glass text-white/50 hover:text-white hover:bg-white/10"
              )}
            >
              {s.name}
            </button>
          ))}
        </div>
      )}

      {currentSeason && (
        <motion.div
          key={currentSeason.seasonNumber}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl p-4 flex items-start gap-4"
        >
          {currentSeason.posterPath && (
            <div className="relative w-14 aspect-[2/3] rounded-lg overflow-hidden flex-shrink-0 shadow-lg">
              <Image
                src={getImageUrl(currentSeason.posterPath, "w185")}
                alt={currentSeason.name}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="text-base font-semibold">{currentSeason.name}</h3>
            <p className="text-xs text-white/40 mt-0.5">
              {currentSeason.airDate && <>{getYear(currentSeason.airDate)} &middot; </>}
              {currentSeason.episodeCount} {currentSeason.episodeCount === 1 ? "Episode" : "Episodes"}
            </p>
            {currentSeason.overview && (
              <p className="text-sm text-white/50 mt-1 line-clamp-2 leading-relaxed">{currentSeason.overview}</p>
            )}
          </div>
        </motion.div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <EpisodeCardSkeleton key={i} />
          ))}
        </div>
      ) : episodes && episodes.length > 0 ? (
        <div className="space-y-2">
          {episodes.map((ep, i) => (
            <motion.div
              key={ep.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.025 }}
              className="group flex gap-3 sm:gap-4 p-3 rounded-xl glass hover:bg-white/[0.07] transition-all duration-200 cursor-pointer"
            >
              <div className="relative w-28 sm:w-36 md:w-44 flex-shrink-0">
                <div className="aspect-video rounded-lg overflow-hidden bg-white/5 shadow-md">
                  {ep.stillPath ? (
                    <Image
                      src={getImageUrl(ep.stillPath, "w300")}
                      alt={ep.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                      <span className="text-xs font-bold text-white/20">S{ep.seasonNumber} E{ep.episodeNumber}</span>
                    </div>
                  )}
                </div>
                <Link
                  href={`/watch/tv/${tvId}/${ep.seasonNumber}/${ep.episodeNumber}`}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg flex items-center justify-center"
                >
                  <div className="w-9 h-9 rounded-full bg-accent shadow-lg shadow-accent/40 flex items-center justify-center transform group-hover:scale-110 transition-transform">
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  </div>
                </Link>
                <div className="absolute bottom-1.5 left-1.5 bg-black/70 text-[10px] text-white px-1.5 py-0.5 rounded font-medium">
                  S{ep.seasonNumber}:E{ep.episodeNumber}
                </div>
              </div>

              <div className="flex-1 min-w-0 py-0.5">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-medium text-white truncate">
                    {ep.episodeNumber}. {ep.name || "Episode " + ep.episodeNumber}
                  </h4>
                  {ep.voteAverage > 0 && (
                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                      <Star className="w-3 h-3 text-accent fill-accent" />
                      <span className="text-xs font-semibold text-accent">{ep.voteAverage.toFixed(1)}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs text-white/40 mb-1.5">
                  {ep.runtime && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatRuntime(ep.runtime)}
                    </span>
                  )}
                  {ep.airDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {formatDate(ep.airDate)}
                    </span>
                  )}
                  {ep.voteCount > 0 && (
                    <span className="text-white/30">{ep.voteCount.toLocaleString()} votes</span>
                  )}
                </div>

                {ep.overview && (
                  <p className="text-xs text-white/40 leading-relaxed line-clamp-2 group-hover:text-white/50 transition-colors">
                    {ep.overview}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-white/30">No episode details available</p>
        </div>
      )}
    </div>
  );
}
