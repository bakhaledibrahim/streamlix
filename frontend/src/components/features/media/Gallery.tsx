"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn, getImageUrl } from "@/lib/utils";
import { X, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";

interface GalleryImage {
  filePath: string;
  width: number;
  height: number;
  type: "poster" | "backdrop" | "logo";
}

interface GalleryProps {
  images: GalleryImage[];
  isLoading?: boolean;
  className?: string;
}

const TABS = [
  { id: "all", label: "All" },
  { id: "poster", label: "Posters" },
  { id: "backdrop", label: "Backdrops" },
  { id: "logo", label: "Logos" },
] as const;

const MASONRY_COLS = { base: 2, sm: 3, lg: 4, xl: 5 };

function getImageHeight(width: number, height: number, colWidth: number): number {
  if (!width || !height) return colWidth * 1.5;
  return (height / width) * colWidth;
}

export function Gallery({ images, isLoading, className }: GalleryProps) {
  const [activeTab, setActiveTab] = useState("all");
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const filtered = activeTab === "all"
    ? images
    : images.filter(img => img.type === activeTab);

  const openLightbox = useCallback((index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  const goNext = useCallback(() => {
    setLightboxIndex(prev => (prev + 1) % filtered.length);
  }, [filtered.length]);

  const goPrev = useCallback(() => {
    setLightboxIndex(prev => (prev - 1 + filtered.length) % filtered.length);
  }, [filtered.length]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!lightboxOpen) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxOpen, closeLightbox, goNext, goPrev]);

  if (isLoading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center gap-2 mb-4">
          {TABS.map((_, i) => (
            <div key={i} className="skeleton h-8 w-20 rounded-full" />
          ))}
        </div>
        <div className="masonry-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="masonry-item">
              <div className="skeleton rounded-xl" style={{ height: `${150 + Math.random() * 200}px` }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!images.length) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center gap-2 mb-4">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-full transition-all",
                activeTab === tab.id
                  ? "bg-primary/20 text-primary-light border border-primary/30"
                  : "bg-white/5 text-white/50 hover:text-white/80"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col items-center justify-center py-16 text-white/30 space-y-3">
          <ImageIcon className="w-12 h-12" />
          <p className="text-sm">No images available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 text-sm font-medium rounded-full transition-all",
                activeTab === tab.id
                  ? "bg-primary/20 text-primary-light border border-primary/30"
                  : "bg-white/5 text-white/50 hover:text-white/80"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-white/30">{filtered.length} images</span>
      </div>

      <div className="masonry-grid">
        {filtered.map((img, i) => (
          <motion.div
            key={`${img.filePath}-${i}`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (i % 10) * 0.05 }}
            className="masonry-item"
          >
            <button
              onClick={() => openLightbox(i)}
              className="block w-full rounded-xl overflow-hidden group relative"
            >
              <Image
                src={getImageUrl(img.filePath, "w500")}
                alt={`Gallery ${i + 1}`}
                width={img.width || 500}
                height={img.height || 750}
                unoptimized
                className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300" />
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {lightboxOpen && filtered[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center modal-backdrop"
            onClick={closeLightbox}
          >
            <motion.div
              key={lightboxIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative max-w-5xl max-h-[90vh] mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={getImageUrl(filtered[lightboxIndex].filePath, "original")}
                alt={`Gallery ${lightboxIndex + 1}`}
                width={filtered[lightboxIndex].width || 1920}
                height={filtered[lightboxIndex].height || 1080}
                unoptimized
                className="max-h-[85vh] w-auto object-contain rounded-2xl"
              />
              <button
                onClick={closeLightbox}
                className="absolute -top-3 -right-3 w-10 h-10 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors shadow-xl"
              >
                <X className="w-5 h-5" />
              </button>
              {filtered.length > 1 && (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); goPrev(); }}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); goNext(); }}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full glass-strong flex items-center justify-center text-white/80 hover:text-white transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-sm text-white/60">
                {lightboxIndex + 1} / {filtered.length}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
