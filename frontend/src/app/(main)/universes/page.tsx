"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import { useState } from "react";
import {
  Globe, Zap, Sword, Wand, Sparkles, Film, Star, ArrowRight,
} from "lucide-react";

interface UniverseMeta {
  slug: string;
  name: string;
  tagline: string;
  primary: string;
  accent: string;
  backdrop: string;
  icon: React.ReactNode;
  count: string;
}

const UNIVERSES: UniverseMeta[] = [
  { slug: "marvel", name: "Marvel Universe", tagline: "Heroes Assemble", primary: "#e23636", accent: "#f78f3f", backdrop: "/7RyHsO4Q7qYcS2jF1GYFzU6n4s.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies, Series & Animated" },
  { slug: "dc", name: "DC Universe", tagline: "Legends Never Die", primary: "#0476ff", accent: "#ffdf00", backdrop: "/5P7nA1JHXJxPyAfc8YxOs0CXjLm.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies, Series & Animated" },
  { slug: "star-wars", name: "Star Wars", tagline: "A Long Time Ago...", primary: "#ffd700", accent: "#0057b8", backdrop: "/2RSirqZG8SskTkR5DttHJK3DmQ.jpg", icon: <Globe className="w-5 h-5" />, count: "Movies, Series & Animated" },
  { slug: "harry-potter", name: "Harry Potter", tagline: "The Magic Begins", primary: "#740001", accent: "#eeba30", backdrop: "/5gJxIV7Bi8gGGnU4CwR5C8GxwHk.jpg", icon: <Wand className="w-5 h-5" />, count: "Movies, Series & Animated" },
  { slug: "lord-of-the-rings", name: "Lord of the Rings", tagline: "One Ring to Rule Them All", primary: "#8B6914", accent: "#4a8c3f", backdrop: "/6UiLb2NeMIkprd2ypEUVl3el3vD.jpg", icon: <Sparkles className="w-5 h-5" />, count: "Movies & Series" },
  { slug: "star-trek", name: "Star Trek", tagline: "To Boldly Go", primary: "#003366", accent: "#00b4d8", backdrop: "/6LWyY9lXLj2Wu7sUTcVtBCPmQMX.jpg", icon: <Globe className="w-5 h-5" />, count: "Movies, Series & Animated" },
  { slug: "james-bond", name: "James Bond", tagline: "Licensed to Thrill", primary: "#111", accent: "#d4af37", backdrop: "/k42UHg6FmFAs1z9KGqYhlYLfH7k.jpg", icon: <Sparkles className="w-5 h-5" />, count: "Movies" },
  { slug: "fast-furious", name: "Fast & Furious", tagline: "Live Your Life a Quarter Mile at a Time", primary: "#ff6b00", accent: "#00bcd4", backdrop: "/A1XBu3CdfxGjcDpi8o2NysvDy0.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies" },
  { slug: "jurassic-park", name: "Jurassic Park", tagline: "Life Finds a Way", primary: "#4a7c3f", accent: "#ff6b35", backdrop: "/bB42KDhWJx2OFhHCk52qVzLZ5m5.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies & Animated" },
  { slug: "transformers", name: "Transformers", tagline: "More Than Meets the Eye", primary: "#8b0000", accent: "#00bfff", backdrop: "/432EvbI5PKYWoxgP0M2pygIP0nH.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies & Animated" },
  { slug: "mission-impossible", name: "Mission: Impossible", tagline: "Your Mission, Should You Choose to Accept It", primary: "#c41e1e", accent: "#ffd700", backdrop: "/7cD4KPryutbQIQcf3AMog2ExPzd.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies" },
  { slug: "john-wick", name: "John Wick", tagline: "Don't Set Him Off", primary: "#0d0d0d", accent: "#ffd700", backdrop: "/bY2lJYwVj0MZ3EKBfG6CMhiQfLx.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies" },
  { slug: "x-men", name: "X-Men", tagline: "Mutants Unleashed", primary: "#1a237e", accent: "#ff5722", backdrop: "/s4IMgW2tDyJ3y8BXYqXZQPkSAXP.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies & Series" },
  { slug: "spider-man", name: "Spider-Man", tagline: "With Great Power...", primary: "#c41e1e", accent: "#1976d2", backdrop: "/e99WBIH4M9pGgqCzYxm9vqjY9Rz.jpg", icon: <Globe className="w-5 h-5" />, count: "Movies & Animated" },
  { slug: "batman", name: "Batman", tagline: "I Am Vengeance", primary: "#111", accent: "#ffeb3b", backdrop: "/btnsVY9FRE7ZWqJQTPqMF8AMcBf.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies, Series & Animated" },
  { slug: "indiana-jones", name: "Indiana Jones", tagline: "It Belongs in a Museum", primary: "#5d4037", accent: "#d4a017", backdrop: "/rzdH4bW1wN2OjoRHdeARw3YRgJN.jpg", icon: <Globe className="w-5 h-5" />, count: "Movies" },
  { slug: "planet-of-the-apes", name: "Planet of the Apes", tagline: "Ape Shall Never Kill Ape", primary: "#2e7d32", accent: "#8d6e63", backdrop: "/l9N2iXTNOthOmFEEjgh9tE0QgdA.jpg", icon: <Globe className="w-5 h-5" />, count: "Movies" },
  { slug: "avatar", name: "Avatar", tagline: "I See You", primary: "#00bcd4", accent: "#7c4dff", backdrop: "/5OjqqxCZ9yT4twWH0b2e3QTiZnC.jpg", icon: <Globe className="w-5 h-5" />, count: "Movies" },
  { slug: "hunger-games", name: "The Hunger Games", tagline: "May the Odds Be Ever in Your Favor", primary: "#c62828", accent: "#ffd700", backdrop: "/dBMV4HXHQrVz4MLq1yQN4ZYsArG.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies" },
  { slug: "pirates-caribbean", name: "Pirates of the Caribbean", tagline: "Drink Up Me Hearties", primary: "#3e2723", accent: "#d4a017", backdrop: "/tAhCJ2SnaBoa6TrBoeFVRQv6Nj8.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies" },
  { slug: "matrix", name: "The Matrix", tagline: "There Is No Spoon", primary: "#00ff41", accent: "#111", backdrop: "/7l3rexPSWlCjCGYVb7Ig8FhTsmr.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies" },
  { slug: "terminator", name: "The Terminator", tagline: "I'll Be Back", primary: "#c62828", accent: "#00bcd4", backdrop: "/7Rv3JeGgYYmRR2gKkDIM2E5Yh6A.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies" },
  { slug: "godzilla-monsterverse", name: "MonsterVerse", tagline: "Long Live the King", primary: "#1a237e", accent: "#ff6f00", backdrop: "/u1K8cdBmMJVpPxYIhk5VSSQiqGn.jpg", icon: <Sword className="w-5 h-5" />, count: "Movies" },
  { slug: "rocky-creed", name: "Rocky & Creed", tagline: "It Ain't About How Hard You Hit", primary: "#c62828", accent: "#ffd700", backdrop: "/1ErzwXkIgqSV5akMT5Vfrc95Erw.jpg", icon: <Zap className="w-5 h-5" />, count: "Movies" },
];

export default function UniversesPage() {
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  return (
    <div className="min-h-screen" style={{ background: "#0A0A0F" }}>
      {/* Hero */}
      <section className="relative overflow-hidden pb-12 pt-28 md:pt-36">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-[120px]" />
        <div className="relative max-w-[1600px] mx-auto px-4 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-5 h-5 text-primary-light" />
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">Explore</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-white">Universes</h1>
            <p className="text-white/40 mt-3 text-base md:text-lg max-w-2xl">
              Dive into complete cinematic universes — every movie, series, and animation from the greatest franchises ever created.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Grid */}
      <section className="max-w-[1600px] mx-auto px-4 lg:px-8 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {UNIVERSES.map((universe, index) => (
            <motion.div
              key={universe.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <Link
                href={`/universe/${universe.slug}`}
                className="group block relative h-52 rounded-2xl overflow-hidden"
                style={{ boxShadow: `0 8px 32px ${universe.primary}22` }}
              >
                <div className="absolute inset-0">
                  {!failedImages.has(universe.slug) && (
                    <Image
                      src={getImageUrl(universe.backdrop, "w780")}
                      alt={universe.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      onError={() => setFailedImages(prev => new Set(prev).add(universe.slug))}
                    />
                  )}
                  <div className="absolute inset-0" style={{
                    background: `linear-gradient(to top, ${universe.primary}cc 0%, ${universe.primary}44 40%, transparent 70%)`,
                  }} />
                  <div className="absolute inset-0 bg-black/20" />
                </div>
                <div className="relative z-10 h-full flex flex-col justify-end p-5">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center justify-center w-7 h-7 rounded-full" style={{ background: `${universe.accent}33`, color: universe.accent }}>
                      {universe.icon}
                    </span>
                    <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: universe.accent }}>
                      {universe.tagline}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white drop-shadow-lg">{universe.name}</h3>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-white/60">{universe.count}</span>
                    <ArrowRight className="w-4 h-4 text-white/40 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
