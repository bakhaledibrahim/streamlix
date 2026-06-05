"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Trophy, Medal, Award, Star } from "lucide-react";

interface AwardBadgeProps {
  name: string;
  year: string;
  category: string;
  won: boolean;
  variant?: "default" | "compact";
  className?: string;
}

const AWARD_ICONS: Record<string, typeof Trophy> = {
  "Academy Awards": Trophy,
  "Oscar": Trophy,
  "Emmy": Star,
  "Golden Globe": Award,
  "BAFTA": Medal,
};

const AWARD_COLORS: Record<string, string> = {
  "Academy Awards": "from-yellow-400 to-yellow-600 text-yellow-400",
  "Oscar": "from-yellow-400 to-yellow-600 text-yellow-400",
  "Emmy": "from-purple-400 to-purple-600 text-purple-400",
  "Golden Globe": "from-amber-400 to-amber-600 text-amber-400",
  "BAFTA": "from-red-400 to-red-600 text-red-400",
};

function getIcon(name: string) {
  const key = Object.keys(AWARD_ICONS).find(k => name.includes(k) || k.includes(name));
  return key ? AWARD_ICONS[key] : Trophy;
}

function getColor(name: string): string {
  const key = Object.keys(AWARD_COLORS).find(k => name.includes(k) || k.includes(name));
  return key ? AWARD_COLORS[key] : "from-primary to-accent text-primary-light";
}

export function AwardBadge({ name, year, category, won, variant = "default", className }: AwardBadgeProps) {
  const Icon = getIcon(name);
  const color = getColor(name);
  const [fromColor, toColor, textColor] = color.split(" ");

  if (variant === "compact") {
    return (
      <motion.div
        whileHover={{ scale: 1.05 }}
        className={cn(
          "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass text-xs transition-all duration-200 hover:bg-white/10 cursor-default",
          className
        )}
      >
        <Icon className={cn("w-3.5 h-3.5", textColor)} />
        <span className="text-white/70 truncate max-w-[120px]">{name}</span>
        <span className={cn(
          "text-[10px] font-semibold px-1.5 py-0.5 rounded-full",
          won ? "bg-accent/10 text-accent" : "bg-white/5 text-white/40"
        )}>
          {won ? "Won" : "Nom."}
        </span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ scale: 1.03, y: -2 }}
      className={cn(
        "glass rounded-2xl p-4 transition-all duration-300 hover:border-white/10 hover:shadow-lg",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br",
          fromColor, toColor, "bg-opacity-20"
        )}>
          <Icon className={cn("w-6 h-6", textColor)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-semibold">{name}</h4>
            <span className={cn(
              "text-[10px] font-bold px-2 py-0.5 rounded-full",
              won
                ? "bg-accent/15 text-accent border border-accent/20"
                : "bg-white/5 text-white/40 border border-white/5"
            )}>
              {won ? "Winner" : "Nominated"}
            </span>
          </div>
          <p className="text-xs text-white/50 mt-1">{category}</p>
          <p className="text-xs text-white/30 mt-0.5">{year}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function AwardBadgeSkeleton() {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-start gap-3">
        <div className="skeleton w-12 h-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-32 rounded" />
          <div className="skeleton h-3 w-24 rounded" />
          <div className="skeleton h-3 w-16 rounded" />
        </div>
      </div>
    </div>
  );
}
