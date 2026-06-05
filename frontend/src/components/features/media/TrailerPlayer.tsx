"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn, getImageUrl } from "@/lib/utils";
import { X, Volume2, VolumeX, Maximize, Minimize, Film } from "lucide-react";
import Image from "next/image";
import type { Video } from "@/types/api";

interface TrailerPlayerProps {
  open: boolean;
  onClose: () => void;
  video: Video | null;
  relatedVideos?: Video[];
  title?: string;
}

export function TrailerPlayer({ open, onClose, video, relatedVideos, title }: TrailerPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleClose = useCallback(() => {
    if (iframeRef.current) {
      iframeRef.current.src = "";
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      setIsLoading(true);
      const timer = setTimeout(() => setIsLoading(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [open, video?.key]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) handleClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, handleClose]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <AnimatePresence>
      {open && video && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-5xl mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl shadow-primary/10">
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-surface">
                  <div className="text-center space-y-3">
                    <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
                    <p className="text-sm text-white/40">Loading video...</p>
                  </div>
                </div>
              )}
              <iframe
                ref={iframeRef}
                src={`https://www.youtube.com/embed/${video.key}?autoplay=1&rel=0${muted ? "&mute=1" : ""}`}
                className="w-full h-full"
                allow="autoplay; encrypted-media; fullscreen"
                allowFullScreen
                onLoad={() => setIsLoading(false)}
              />

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); setMuted(!muted); }}
                    className="w-9 h-9 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors"
                  >
                    {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                    className="w-9 h-9 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors"
                  >
                    {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                  </button>
                </div>
                <span className="text-xs text-white/40 bg-black/50 px-2 py-1 rounded">
                  {video.name}
                </span>
              </div>
            </div>

            <button
              onClick={handleClose}
              className="absolute -top-3 -right-3 w-10 h-10 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors shadow-xl z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {title && (
              <div className="mt-4 mb-2">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-sm text-white/50 mt-1">{video.name}</p>
              </div>
            )}

            {relatedVideos && relatedVideos.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-white/60 mb-3">Related Trailers</h4>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {relatedVideos.filter(v => v.key !== video.key).slice(0, 6).map((v) => (
                    <button
                      key={v.id}
                      onClick={(e) => { e.stopPropagation(); }}
                      className="flex-shrink-0 w-[180px] group"
                    >
                      <div className="aspect-video rounded-lg overflow-hidden bg-surface relative">
                        <Image
                          src={`https://img.youtube.com/vi/${v.key}/mqdefault.jpg`}
                          alt={v.name}
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Film className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <p className="text-xs text-white/60 mt-1.5 truncate">{v.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
