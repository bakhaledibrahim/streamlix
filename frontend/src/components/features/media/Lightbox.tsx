"use client";

import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { getImageUrl } from "@/lib/utils";

interface LightboxImage {
  filePath: string;
  type: string;
}

interface LightboxProps {
  images: LightboxImage[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (i: number | null) => void;
}

export function Lightbox({ images, currentIndex, onClose, onNavigate }: LightboxProps) {
  if (currentIndex === null) return null;
  const img = images[currentIndex];
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        key="lightbox"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
        onClick={onClose}
      >
        <div className="relative max-w-5xl max-h-[90vh] mx-4" onClick={(e) => e.stopPropagation()}>
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src={getImageUrl(img.filePath, "original")}
              alt={`Image ${currentIndex + 1}`}
              width={800}
              height={450}
              className="max-h-[85vh] w-auto object-contain rounded-2xl"
              unoptimized
            />
          </div>
          <div className="absolute top-4 right-4 flex gap-2">
            <button onClick={() => onNavigate(currentIndex - 1)} disabled={currentIndex === 0} className="p-2 rounded-full bg-black/50 text-white hover:bg-white/10 disabled:opacity-30 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={() => onNavigate(currentIndex + 1)} disabled={currentIndex >= images.length - 1} className="p-2 rounded-full bg-black/50 text-white hover:bg-white/10 disabled:opacity-30 transition-all">
              <ChevronRight className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-2 rounded-full bg-black/50 text-white hover:bg-white/10 transition-all">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
            {currentIndex + 1} / {images.length}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
