"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Star, Clock, Calendar } from "lucide-react";
import { moviesApi } from "@/services/endpoints";
import { getImageUrl, formatRating, formatRuntime, getYear } from "@/lib/utils";
import { VideoPlayer } from "@/components/features/player/VideoPlayer";
import type { MovieDetails } from "@/types/api";

const VIDFAST_BASE = "https://vidfast.pro/movie";

export default function MovieWatchPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const [showOverlay, setShowOverlay] = useState(true);
  let idleTimer: ReturnType<typeof setTimeout>;

  const { data: movie } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => moviesApi.getDetails(id),
    select: (res) => res.data.data as MovieDetails,
    enabled: !isNaN(id),
  });

  const embedUrl = !isNaN(id)
    ? `${VIDFAST_BASE}/${id}?autoPlay=true&title=false&poster=false&theme=00D4AA`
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
                onClick={() => router.push(`/movie/${id}`)}
                className="pointer-events-auto flex items-center gap-2 px-3 py-2 rounded-xl bg-black/40 hover:bg-black/60 text-white/80 hover:text-white transition-all text-sm backdrop-blur-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              {movie && (
                <h1 className="text-lg font-bold text-white truncate pointer-events-auto">
                  {movie.title}
                </h1>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
