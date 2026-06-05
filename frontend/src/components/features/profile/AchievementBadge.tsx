"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Lock, Sparkles, Trophy, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface AchievementBadgeProps {
  icon: LucideIcon;
  title: string;
  description: string;
  unlocked: boolean;
  progress?: number;
  progressMax?: number;
  rarity?: "common" | "rare" | "epic" | "legendary";
  onUnlock?: () => void;
  className?: string;
}

const RARITY_STYLES: Record<string, { border: string; glow: string; bg: string; icon: string }> = {
  common: {
    border: "border-white/10",
    glow: "shadow-white/5",
    bg: "from-white/5 to-transparent",
    icon: "text-white/60",
  },
  rare: {
    border: "border-primary/30",
    glow: "shadow-primary/20",
    bg: "from-primary/10 to-transparent",
    icon: "text-primary-light",
  },
  epic: {
    border: "border-accent/30",
    glow: "shadow-accent/20",
    bg: "from-accent/10 to-transparent",
    icon: "text-accent-light",
  },
  legendary: {
    border: "border-yellow-400/30",
    glow: "shadow-yellow-400/20",
    bg: "from-yellow-400/10 to-transparent",
    icon: "text-yellow-400",
  },
};

export function AchievementBadge({
  icon: Icon, title, description, unlocked, progress = 0, progressMax = 100,
  rarity = "common", className
}: AchievementBadgeProps) {
  const [showUnlock, setShowUnlock] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const styles = RARITY_STYLES[rarity];
  const progressPercent = Math.min((progress / progressMax) * 100, 100);

  useEffect(() => {
    if (unlocked && !hasAnimated) {
      setShowUnlock(true);
      setHasAnimated(true);
      const timer = setTimeout(() => setShowUnlock(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [unlocked, hasAnimated]);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        whileHover={{ scale: 1.03 }}
        className={cn(
          "relative glass rounded-2xl p-4 transition-all duration-300 overflow-hidden",
          unlocked ? "hover:border-white/15" : "opacity-60",
          unlocked && styles.border,
          unlocked && styles.glow,
          className
        )}
      >
        {unlocked && (
          <div className={cn("absolute inset-0 bg-gradient-to-br opacity-10", styles.bg)} />
        )}

        <div className="relative z-10 flex items-start gap-3">
          <div className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 bg-gradient-to-br",
            unlocked ? styles.bg : "from-white/5 to-transparent"
          )}>
            {unlocked ? (
              <motion.div
                initial={{ rotate: -20, scale: 0 }}
                animate={{ rotate: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Icon className={cn("w-6 h-6", styles.icon)} />
              </motion.div>
            ) : (
              <Lock className="w-5 h-5 text-white/30" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className={cn(
                "text-sm font-semibold truncate",
                unlocked ? "text-white" : "text-white/50"
              )}>
                {title}
              </h4>
              <span className={cn(
                "text-[10px] font-medium px-1.5 py-0.5 rounded-full capitalize",
                unlocked
                  ? "bg-white/10 text-white/60"
                  : "bg-white/5 text-white/30"
              )}>
                {rarity}
              </span>
            </div>
            <p className={cn(
              "text-xs mt-0.5",
              unlocked ? "text-white/50" : "text-white/30"
            )}>
              {description}
            </p>

            {!unlocked && progressMax > 0 && (
              <div className="mt-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-white/30">Progress</span>
                  <span className="text-[10px] text-white/30">{progress}/{progressMax}</span>
                </div>
                <div className="progress-bar">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="progress-bar-fill"
                  />
                </div>
              </div>
            )}
          </div>

          <ChevronRight className={cn(
            "w-4 h-4 flex-shrink-0",
            unlocked ? "text-white/30" : "text-white/20"
          )} />
        </div>
      </motion.div>

      <AnimatePresence>
        {showUnlock && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.8 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="fixed bottom-8 right-8 z-50 glass-strong rounded-2xl p-5 shadow-2xl shadow-primary/20 max-w-sm"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400/30 to-yellow-600/30 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ duration: 0.6 }}
                  >
                    <Sparkles className="w-8 h-8 text-yellow-400" />
                  </motion.div>
                </div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: "spring" }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent flex items-center justify-center"
                >
                  <Trophy className="w-3 h-3 text-white" />
                </motion.div>
              </div>
              <div>
                <p className="text-xs text-accent font-semibold mb-1">Achievement Unlocked!</p>
                <h4 className="text-base font-bold">{title}</h4>
                <p className="text-xs text-white/50 mt-1">{description}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function AchievementBadgeSkeleton() {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <div className="skeleton w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-28 rounded" />
          <div className="skeleton h-3 w-36 rounded" />
        </div>
      </div>
    </div>
  );
}
