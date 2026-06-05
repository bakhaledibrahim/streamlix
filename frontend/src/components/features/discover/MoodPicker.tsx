"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Brain, Sun, Heart, Skull, Users, Popcorn, Moon, Frown, Laugh, Rocket, X
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Mood {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  glowColor: string;
}

const MOODS: Mood[] = [
  { id: "mind-blowing", label: "Mind Blowing", description: "Complex narratives that make you think", icon: Brain, gradient: "from-violet-600 to-purple-900", glowColor: "rgba(139,92,246,0.4)" },
  { id: "feel-good", label: "Feel Good", description: "Warm and uplifting stories", icon: Sun, gradient: "from-amber-400 to-orange-600", glowColor: "rgba(251,191,36,0.4)" },
  { id: "romantic", label: "Romantic", description: "Love stories and heartwarming tales", icon: Heart, gradient: "from-pink-500 to-rose-700", glowColor: "rgba(236,72,153,0.4)" },
  { id: "thriller", label: "Thriller", description: "Edge-of-your-seat suspense", icon: Skull, gradient: "from-red-700 to-red-950", glowColor: "rgba(220,38,38,0.4)" },
  { id: "family-night", label: "Family Night", description: "Fun for the whole family", icon: Users, gradient: "from-teal-500 to-emerald-700", glowColor: "rgba(20,184,166,0.4)" },
  { id: "weekend-binge", label: "Weekend Binge", description: "Can't-stop-watching series", icon: Popcorn, gradient: "from-yellow-500 to-yellow-800", glowColor: "rgba(234,179,8,0.4)" },
  { id: "dark", label: "Dark", description: "Gritty and intense storytelling", icon: Moon, gradient: "from-slate-800 to-slate-950", glowColor: "rgba(100,116,139,0.4)" },
  { id: "emotional", label: "Emotional", description: "Tissues not included", icon: Frown, gradient: "from-blue-500 to-indigo-800", glowColor: "rgba(59,130,246,0.4)" },
  { id: "funny", label: "Funny", description: "Laugh-out-loud comedies", icon: Laugh, gradient: "from-lime-400 to-green-600", glowColor: "rgba(132,204,22,0.4)" },
  { id: "sci-fi", label: "Sci-Fi", description: "Otherworldly adventures", icon: Rocket, gradient: "from-cyan-500 to-blue-800", glowColor: "rgba(6,182,212,0.4)" },
];

interface MoodPickerProps {
  selectedMood: string | null;
  onSelect: (mood: string | null) => void;
  className?: string;
}

export function MoodPicker({ selectedMood, onSelect, className }: MoodPickerProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">What are you in the mood for?</h3>
        {selectedMood && (
          <button
            onClick={() => onSelect(null)}
            className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {MOODS.map((mood, i) => {
          const isSelected = selectedMood === mood.id;
          const Icon = mood.icon;
          return (
            <motion.button
              key={mood.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.3 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(isSelected ? null : mood.id)}
              className={cn(
                "relative group rounded-2xl p-4 text-left transition-all duration-300 overflow-hidden",
                "border border-white/5",
                isSelected
                  ? "ring-2 ring-primary shadow-lg shadow-primary/20"
                  : "hover:border-white/10"
              )}
              style={isSelected ? { boxShadow: `0 0 30px ${mood.glowColor}` } : undefined}
            >
              <div className={cn(
                "absolute inset-0 opacity-20 bg-gradient-to-br",
                mood.gradient
              )} />
              <div className="relative z-10 space-y-2">
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300",
                  isSelected
                    ? "bg-primary/20 text-primary-light"
                    : "bg-white/5 text-white/60 group-hover:bg-white/10 group-hover:text-white"
                )}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/90 group-hover:text-white transition-colors">
                    {mood.label}
                  </p>
                  <p className="text-[10px] text-white/40 mt-0.5 leading-tight">
                    {mood.description}
                  </p>
                </div>
              </div>
              {isSelected && (
                <motion.div
                  layoutId="moodSelected"
                  className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
