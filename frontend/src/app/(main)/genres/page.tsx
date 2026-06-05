"use client";

import { useQuery } from "@tanstack/react-query";
import { genresApi } from "@/services/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import { motion } from "framer-motion";
import { Film, Tv, Clapperboard, Sparkles } from "lucide-react";
import Link from "next/link";

const genreColors = [
  "from-primary/30 to-accent/30",
  "from-neon-pink/30 to-neon-cyan/30",
  "from-neon-cyan/30 to-primary/30",
  "from-accent/30 to-neon-violet/30",
  "from-neon-violet/30 to-neon-pink/30",
  "from-primary/20 to-neon-pink/20",
  "from-accent/20 to-primary/30",
  "from-neon-cyan/20 to-accent/30",
];

const genreIcons = [
  "🎬", "🎭", "😂", "🔪", "🤖", "👻", "💕", "🐭",
  "🔫", "🕵️", "🚀", "🧙", "🎵", "🏆", "🌍", "🧛",
  "🎪", "📺", "⚔️", "🧟", "🦸", "🤠", "🧠", "👽",
  "🎨", "📖", "🕰️", "⚽",
];

export default function GenresPage() {
  const { data: movieGenres, isLoading: mLoading } = useQuery({
    queryKey: ["genres", "movies"],
    queryFn: () => genresApi.movies(),
    select: (res: any) => res.data.data?.genres || [],
  });

  const { data: tvGenres, isLoading: tLoading } = useQuery({
    queryKey: ["genres", "tv"],
    queryFn: () => genresApi.tv(),
    select: (res: any) => res.data.data?.genres || [],
  });

  if (mLoading || tLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <Skeleton className="h-10 w-48 mb-2" />
        <Skeleton className="h-5 w-64 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  const allMovieGenres = movieGenres || [];
  const allTvGenres = tvGenres || [];

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 space-y-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <Clapperboard className="w-7 h-7 text-primary-light" />
          <h1 className="text-3xl lg:text-4xl font-bold">Genres</h1>
        </div>
        <p className="text-white/40">Browse thousands of movies and TV shows by genre</p>
      </motion.div>

      <div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex items-center gap-2 mb-6"
        >
          <Film className="w-5 h-5 text-primary-light" />
          <h2 className="text-xl lg:text-2xl font-semibold">Movie Genres</h2>
          <span className="text-sm text-white/30 ml-auto">{allMovieGenres.length} genres</span>
        </motion.div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {allMovieGenres.map((genre: any, i: number) => (
            <motion.div
              key={genre.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
            >
              <Link
                href={`/discover?genre=${genre.id}&type=movie`}
                className={`
                  block relative p-6 rounded-2xl overflow-hidden
                  bg-gradient-to-br ${genreColors[i % genreColors.length]}
                  border border-white/5 hover:border-white/20
                  transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:shadow-primary/10
                  group
                `}
              >
                <span className="text-2xl mb-3 block">{genreIcons[i % genreIcons.length]}</span>
                <h3 className="text-lg font-bold mb-1">{genre.name}</h3>
                <p className="text-xs text-white/50 group-hover:text-white/70 transition-colors">
                  Browse movies
                </p>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Sparkles className="w-4 h-4 text-white/30" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="flex items-center gap-2 mb-6"
        >
          <Tv className="w-5 h-5 text-accent" />
          <h2 className="text-xl lg:text-2xl font-semibold">TV Genres</h2>
          <span className="text-sm text-white/30 ml-auto">{allTvGenres.length} genres</span>
        </motion.div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {allTvGenres.map((genre: any, i: number) => (
            <motion.div
              key={genre.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
            >
              <Link
                href={`/discover?genre=${genre.id}&type=tv`}
                className={`
                  block relative p-6 rounded-2xl overflow-hidden
                  bg-gradient-to-br ${genreColors[(i + 3) % genreColors.length]}
                  border border-white/5 hover:border-white/20
                  transition-all duration-300 hover:scale-[1.03] hover:shadow-xl hover:shadow-accent/10
                  group
                `}
              >
                <span className="text-2xl mb-3 block">{genreIcons[(i + 10) % genreIcons.length]}</span>
                <h3 className="text-lg font-bold mb-1">{genre.name}</h3>
                <p className="text-xs text-white/50 group-hover:text-white/70 transition-colors">
                  Browse TV shows
                </p>
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Sparkles className="w-4 h-4 text-white/30" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
