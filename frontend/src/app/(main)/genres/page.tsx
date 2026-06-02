"use client";

import { useQuery } from "@tanstack/react-query";
import { genresApi } from "@/services/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import { motion } from "framer-motion";
import { Film, Tv } from "lucide-react";
import Link from "next/link";

const genreColors = [
  "from-primary/30 to-accent/30",
  "from-neon-pink/30 to-neon-cyan/30",
  "from-neon-cyan/30 to-primary/30",
  "from-accent/30 to-neon-violet/30",
  "from-neon-violet/30 to-neon-pink/30",
  "from-primary/20 to-neon-pink/20",
];

export default function GenresPage() {
  const { data: movieGenres, isLoading: mLoading } = useQuery({
    queryKey: ["genres", "movies"],
    queryFn: () => genresApi.movies(),
    select: (res) => res.data.data?.genres || [],
  });

  const { data: tvGenres, isLoading: tLoading } = useQuery({
    queryKey: ["genres", "tv"],
    queryFn: () => genresApi.tv(),
    select: (res) => res.data.data?.genres || [],
  });

  if (mLoading || tLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8 space-y-10">
      <div>
        <h1 className="text-3xl font-bold mb-2">Genres</h1>
        <p className="text-white/40">Browse content by genre</p>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Film className="w-5 h-5 text-primary-light" />
          Movie Genres
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {movieGenres.map((genre: any, i: number) => (
            <motion.div
              key={genre.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03 }}
            >
              <Link
                href={`/discover?genre=${genre.id}&type=movie`}
                className={`block p-5 rounded-2xl bg-gradient-to-br ${genreColors[i % genreColors.length]} border border-white/5 hover:border-white/20 transition-all hover:scale-[1.02]`}
              >
                <h3 className="text-lg font-semibold">{genre.name}</h3>
                <p className="text-sm text-white/40 mt-1">Browse movies</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Tv className="w-5 h-5 text-accent" />
          TV Genres
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {tvGenres.map((genre: any, i: number) => (
            <motion.div
              key={genre.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03 }}
            >
              <Link
                href={`/discover?genre=${genre.id}&type=tv`}
                className={`block p-5 rounded-2xl bg-gradient-to-br ${genreColors[(i + 3) % genreColors.length]} border border-white/5 hover:border-white/20 transition-all hover:scale-[1.02]`}
              >
                <h3 className="text-lg font-semibold">{genre.name}</h3>
                <p className="text-sm text-white/40 mt-1">Browse TV shows</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
