"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback, useMemo } from "react";
import { ArrowLeft, ChevronRight, List, X, Play } from "lucide-react";
import { tvApi } from "@/services/endpoints";
import { getImageUrl } from "@/lib/utils";
import { VideoPlayer } from "@/components/features/player/VideoPlayer";

const VIDFAST_BASE = "https://vidfast.pro/tv";

interface Episode {
  id: number;
  name: string;
  episodeNumber: number;
  stillPath: string | null;
}

export default function TvWatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const season = Number(params.season);
  const episode = Number(params.episode);
  const [showOverlay, setShowOverlay] = useState(true);
  const [showEpisodes, setShowEpisodes] = useState(false);
  const [filterSeason, setFilterSeason] = useState(season);
  let idleTimer: ReturnType<typeof setTimeout>;

  const { data: tv } = useQuery({
    queryKey: ["tv", id],
    queryFn: () => tvApi.getDetails(id),
    select: (res) => res.data.data as Record<string, any>,
    enabled: !isNaN(id),
  });

  const seasons: { seasonNumber: number; name: string; episodeCount: number }[] = useMemo(
    () => (tv?.seasons || [])
      .filter((s: any) => s.season_number > 0 && s.episode_count > 0)
      .map((s: any) => ({
        seasonNumber: s.season_number,
        name: s.name,
        episodeCount: s.episode_count,
      })),
    [tv]
  );

  const { data: episodes } = useQuery({
    queryKey: ["tv", id, "season", filterSeason],
    queryFn: () => tvApi.getSeason(id, filterSeason),
    select: (res) => {
      const raw = res.data.data as Record<string, any>;
      if (!raw?.episodes) return [];
      return (raw.episodes as any[])
        .filter((ep: any) => ep.episode_number > 0)
        .map((ep: any) => ({
          id: ep.id,
          name: ep.name,
          episodeNumber: ep.episode_number,
          stillPath: ep.still_path || null,
        })) as Episode[];
    },
    enabled: !isNaN(filterSeason) && filterSeason > 0,
  });

  const episodeNumbers = useMemo(
    () => episodes?.map((ep: any) => ep.episodeNumber) || [],
    [episodes]
  );

  const currentEpIndex = episodeNumbers.indexOf(episode);
  const hasNext = currentEpIndex < episodeNumbers.length - 1;

  const embedUrl = !isNaN(id) && !isNaN(season) && !isNaN(episode)
    ? `${VIDFAST_BASE}/${id}/${season}/${episode}?autoPlay=true&title=false&poster=false&nextButton=true&autoNext=true&theme=00D4AA`
    : null;

  const resetIdle = useCallback(() => {
    setShowOverlay(true);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => setShowOverlay(false), 3000);
  }, []);

  useEffect(() => {
    resetIdle();
    const handleEvent = () => resetIdle();
    window.addEventListener("mousemove", handleEvent);
    window.addEventListener("keydown", handleEvent);
    return () => {
      window.removeEventListener("mousemove", handleEvent);
      window.removeEventListener("keydown", handleEvent);
      clearTimeout(idleTimer);
    };
  }, [resetIdle]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowEpisodes(false);
    };
    if (showEpisodes) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showEpisodes]);

  useEffect(() => {
    setFilterSeason(season);
  }, [season]);

  if (!embedUrl) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="relative flex-1">
        <VideoPlayer src={embedUrl} />

        <div
          className={`absolute inset-0 transition-opacity duration-500 pointer-events-none ${
            showOverlay ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/80 to-transparent pointer-events-none">
            <div className="flex items-center gap-3 p-4">
              <button
                onClick={() => router.push(`/tv/${id}`)}
                className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-black/40 hover:bg-black/60 text-white/80 hover:text-white transition-all text-sm backdrop-blur-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              {tv && (
                <h1 className="text-lg font-bold text-white truncate pointer-events-auto">
                  {tv.name}
                </h1>
              )}
              <div className="ml-auto pointer-events-auto">
                <button
                  onClick={() => setShowEpisodes(!showEpisodes)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-all text-sm backdrop-blur-sm"
                  title="Episodes"
                >
                  <List className="w-4 h-4" />
                  <span className="hidden sm:inline">Episodes</span>
                </button>
              </div>
            </div>
          </div>

          {hasNext && (
            <div className="absolute inset-y-0 right-0 flex items-center pointer-events-none">
              <button
                onClick={() => router.push(`/watch/tv/${id}/${season}/${episode + 1}`)}
                className="pointer-events-auto mr-4 p-3 rounded-xl bg-black/40 hover:bg-black/60 text-white transition-all backdrop-blur-sm"
                title="Next episode"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          )}
        </div>

        {showEpisodes && (
          <div className="absolute inset-0 bg-black/60 pointer-events-auto" onClick={() => setShowEpisodes(false)}>
            <div className="absolute right-0 top-0 bottom-0 w-full max-w-lg bg-surface border-l border-white/10 shadow-2xl flex flex-col animate-slide-in" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <h2 className="text-lg font-bold text-white">Episodes</h2>
                <button
                  onClick={() => setShowEpisodes(false)}
                  className="p-2 rounded-xl hover:bg-white/10 text-white/60 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex gap-1.5 overflow-x-auto px-6 py-3 border-b border-white/5 scrollbar-thin">
                {seasons.map((s) => (
                  <button
                    key={s.seasonNumber}
                    onClick={() => setFilterSeason(s.seasonNumber)}
                    className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                      filterSeason === s.seasonNumber
                        ? "bg-white text-black"
                        : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto py-2 px-3 space-y-1">
                {episodes?.map((ep) => {
                  const isCurrent = ep.episodeNumber === episode && filterSeason === season;
                  return (
                    <button
                      key={ep.episodeNumber}
                      onClick={() => {
                        router.push(`/watch/tv/${id}/${filterSeason}/${ep.episodeNumber}`);
                        setShowEpisodes(false);
                      }}
                      className={`w-full text-left flex gap-4 p-3 rounded-xl transition-all group ${
                        isCurrent ? "bg-white/10" : "hover:bg-white/5"
                      }`}
                    >
                      <div className="relative w-36 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white/5">
                        {ep.stillPath ? (
                          <img
                            src={getImageUrl(ep.stillPath, "w300")}
                            alt={ep.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <span className="text-white/20 text-sm">E{ep.episodeNumber}</span>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center">
                          <Play className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-all" />
                        </div>
                      </div>
                      <div className="min-w-0 flex-1 pt-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-white/40 font-medium">E{ep.episodeNumber}</span>
                          {isCurrent && (
                            <span className="text-[10px] font-semibold text-accent tracking-wider uppercase">Watching</span>
                          )}
                        </div>
                        <p className="text-sm text-white/90 font-medium truncate mt-0.5">{ep.name || `Episode ${ep.episodeNumber}`}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
