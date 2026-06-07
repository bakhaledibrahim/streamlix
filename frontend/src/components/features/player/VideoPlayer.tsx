"use client";

import { useState, useRef, useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface VideoPlayerProps {
  src: string;
}

export function VideoPlayer({ src }: VideoPlayerProps) {
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const errorTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const readyTimerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
      if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setState("loading");

    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => {
      setState((prev) => (prev === "loading" ? "error" : prev));
    }, 15000);

    if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
    readyTimerRef.current = setTimeout(() => setState("ready"), 2000);

    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
      if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
    };
  }, [src]);

  const handleRetry = () => {
    setState("loading");

    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => {
      setState((prev) => (prev === "loading" ? "error" : prev));
    }, 15000);

    if (readyTimerRef.current) clearTimeout(readyTimerRef.current);
    readyTimerRef.current = setTimeout(() => setState("ready"), 2000);
  };

  return (
    <div className="relative w-full h-full bg-black">
      {state === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 z-10 bg-black">
          <div className="relative">
            <div className="w-14 h-14 rounded-full border-[3px] border-white/10 border-t-accent animate-spin" />
          </div>
          <div className="text-center space-y-1.5">
            <p className="text-sm font-medium text-white/70">Preparing your stream</p>
            <p className="text-xs text-white/30">Loading video source...</p>
          </div>
        </div>
      )}

      {state === "error" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 z-10 bg-black px-6">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="w-7 h-7 text-red-400" />
          </div>
          <div className="text-center max-w-sm space-y-2">
            <p className="text-base font-semibold text-white/80">Source unavailable</p>
            <p className="text-sm text-white/40 leading-relaxed">
              This video could not be loaded. It may be restricted in your region or temporarily unavailable.
            </p>
          </div>
          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-light text-white text-sm font-medium transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/25"
          >
            <RefreshCw className="w-4 h-4" />
            Try again
          </button>
        </div>
      ) : (
        <iframe
          src={src}
          className="w-full h-full"
          allowFullScreen
          allow="autoplay; fullscreen; picture-in-picture"
        />
      )}
    </div>
  );
}
