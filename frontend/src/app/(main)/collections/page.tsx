"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { discoverApi } from "@/services/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, getImageUrl, getYear } from "@/lib/utils";
import {
  Layers, Film, Clock, Star, TrendingUp, ChevronRight,
  Play, Info, CalendarDays, ListOrdered,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";


interface CollectionGroup {
  id: string;
  title: string;
  description: string;
  itemCount: number;
  backdrop: string | null;
  items: {
    id: number;
    title: string;
    poster: string | null;
    year: number;
    rating: number;
    mediaType: "movie" | "tv";
  }[];
}

const COLLECTION_GROUPS: CollectionGroup[] = [
  {
    id: "dune", title: "Dune Saga", description: "Frank Herbert's epic science fiction series",
    itemCount: 3, backdrop: null,
    items: [
      { id: 1, title: "Dune", poster: null, year: 2021, rating: 8.0, mediaType: "movie" },
      { id: 2, title: "Dune: Part Two", poster: null, year: 2024, rating: 8.8, mediaType: "movie" },
      { id: 3, title: "Dune: Messiah", poster: null, year: 2026, rating: 0, mediaType: "movie" },
    ],
  },
  {
    id: "nolan", title: "Christopher Nolan Collection", description: "Mind-bending films by the visionary director",
    itemCount: 12, backdrop: null,
    items: [
      { id: 4, title: "Inception", poster: null, year: 2010, rating: 8.8, mediaType: "movie" },
      { id: 5, title: "Interstellar", poster: null, year: 2014, rating: 8.7, mediaType: "movie" },
      { id: 6, title: "The Dark Knight", poster: null, year: 2008, rating: 9.0, mediaType: "movie" },
      { id: 7, title: "Oppenheimer", poster: null, year: 2023, rating: 8.5, mediaType: "movie" },
      { id: 8, title: "Tenet", poster: null, year: 2020, rating: 7.5, mediaType: "movie" },
    ],
  },
  {
    id: "mcu", title: "Marvel Cinematic Universe", description: "The biggest superhero franchise",
    itemCount: 33, backdrop: null,
    items: [
      { id: 9, title: "Avengers: Endgame", poster: null, year: 2019, rating: 8.4, mediaType: "movie" },
      { id: 10, title: "Infinity War", poster: null, year: 2018, rating: 8.4, mediaType: "movie" },
      { id: 11, title: "Iron Man", poster: null, year: 2008, rating: 7.9, mediaType: "movie" },
      { id: 12, title: "Guardians of the Galaxy", poster: null, year: 2014, rating: 8.0, mediaType: "movie" },
    ],
  },
  {
    id: "ghibli", title: "Studio Ghibli", description: "Magical animated masterpieces",
    itemCount: 22, backdrop: null,
    items: [
      { id: 13, title: "Spirited Away", poster: null, year: 2001, rating: 8.6, mediaType: "movie" },
      { id: 14, title: "My Neighbor Totoro", poster: null, year: 1988, rating: 8.2, mediaType: "movie" },
      { id: 15, title: "Princess Mononoke", poster: null, year: 1997, rating: 8.4, mediaType: "movie" },
    ],
  },
  {
    id: "tarantino", title: "Quentin Tarantino", description: "Stylish, impactful cinema",
    itemCount: 10, backdrop: null,
    items: [
      { id: 16, title: "Pulp Fiction", poster: null, year: 1994, rating: 8.9, mediaType: "movie" },
      { id: 17, title: "Kill Bill: Vol 1", poster: null, year: 2003, rating: 8.1, mediaType: "movie" },
      { id: 18, title: "Inglourious Basterds", poster: null, year: 2009, rating: 8.4, mediaType: "movie" },
      { id: 19, title: "Django Unchained", poster: null, year: 2012, rating: 8.5, mediaType: "movie" },
      { id: 20, title: "Once Upon a Time in Hollywood", poster: null, year: 2019, rating: 7.7, mediaType: "movie" },
    ],
  },
  {
    id: "sci-fi-classics", title: "Sci-Fi Classics", description: "Timeless science fiction films",
    itemCount: 8, backdrop: null,
    items: [
      { id: 21, title: "2001: A Space Odyssey", poster: null, year: 1968, rating: 8.3, mediaType: "movie" },
      { id: 22, title: "Blade Runner", poster: null, year: 1982, rating: 8.1, mediaType: "movie" },
      { id: 23, title: "The Matrix", poster: null, year: 1999, rating: 8.7, mediaType: "movie" },
      { id: 24, title: "Alien", poster: null, year: 1979, rating: 8.2, mediaType: "movie" },
    ],
  },
];

function CollectionCard({ collection }: { collection: CollectionGroup }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div layout className="glass-strong rounded-2xl overflow-hidden">
      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center flex-shrink-0">
            <Layers className="w-5 h-5 text-primary-light" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white/90">{collection.title}</h3>
            <p className="text-xs text-white/40 mt-0.5">{collection.description}</p>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-white/30">
              <span className="flex items-center gap-1"><ListOrdered className="w-3 h-3" />{collection.itemCount} items</span>
              <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{collection.items[0].year} - {collection.items[collection.items.length - 1].year}</span>
            </div>
          </div>
        </div>
        <div className={cn("space-y-2 overflow-hidden transition-all", expanded ? "max-h-[2000px]" : "max-h-[140px]")}>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {collection.items.map((item) => (
              <Link key={item.id} href={`/${item.mediaType}/${item.id}`}
                className="glass rounded-xl p-2.5 text-center hover:bg-white/[0.08] transition-colors group/card"
              >
                <div className="w-full aspect-[2/3] rounded-lg overflow-hidden mb-2 bg-white/5">
                  {item.poster ? (
                    <img src={getImageUrl(item.poster, "w185")} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/10 text-xs">
                      <Film className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <p className="text-xs font-medium truncate text-white/70 group-hover/card:text-primary-light transition-colors">{item.title}</p>
                <div className="flex items-center justify-center gap-1 mt-0.5">
                  <span className="text-[10px] text-white/30">{item.year}</span>
                  {item.rating > 0 && (
                    <span className="text-[10px] text-yellow-400/70 flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5" />{item.rating}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
        {collection.items.length > 5 && (
          <button onClick={() => setExpanded(!expanded)} className="mt-3 text-xs text-primary-light hover:text-accent transition-colors flex items-center gap-1 w-full justify-center py-1 rounded-lg glass">
            {expanded ? "Show less" : `Show all ${collection.items.length} items`}
            <ChevronRight className={cn("w-3 h-3 transition-transform", expanded && "rotate-90")} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function CollectionsPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Layers className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold">Collections</h1>
        </div>
        <p className="text-white/40 mb-8">Curated groupings of movies and shows</p>

        <div className="grid grid-cols-1 gap-6">
          {COLLECTION_GROUPS.map((collection, i) => (
            <motion.div key={collection.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1, duration: 0.4 }}>
              <CollectionCard collection={collection} />
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
