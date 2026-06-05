"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import {
  Trophy, Star, Film, Monitor, Award, Medal, Sparkles, ChevronDown, Search, X,
} from "lucide-react";

interface AwardEntry {
  id: string;
  category: string;
  winner: boolean;
  year: number;
  mediaTitle: string;
  mediaType: "movie" | "tv";
  mediaId: number;
  poster: string | null;
  description: string;
}

interface AwardCeremony {
  id: string;
  name: string;
  year: number;
  logo: string | null;
  entries: AwardEntry[];
}

const AWARDS_DATA: AwardCeremony[] = [
  {
    id: "oscars-2024", name: "Academy Awards", year: 2024, logo: null,
    entries: [
      { id: "o1", category: "Best Picture", winner: true, year: 2024, mediaTitle: "Oppenheimer", mediaType: "movie", mediaId: 1, poster: null, description: "Epic biographical thriller" },
      { id: "o2", category: "Best Director", winner: true, year: 2024, mediaTitle: "Oppenheimer", mediaType: "movie", mediaId: 1, poster: null, description: "Christopher Nolan" },
      { id: "o3", category: "Best Actor", winner: true, year: 2024, mediaTitle: "Oppenheimer", mediaType: "movie", mediaId: 1, poster: null, description: "Cillian Murphy" },
      { id: "o4", category: "Best Actress", winner: true, year: 2024, mediaTitle: "Poor Things", mediaType: "movie", mediaId: 2, poster: null, description: "Emma Stone" },
      { id: "o5", category: "Best Supporting Actor", winner: true, year: 2024, mediaTitle: "Oppenheimer", mediaType: "movie", mediaId: 1, poster: null, description: "Robert Downey Jr." },
      { id: "o6", category: "Best Original Screenplay", winner: true, year: 2024, mediaTitle: "Anatomy of a Fall", mediaType: "movie", mediaId: 3, poster: null, description: "Justine Triet & Arthur Harari" },
      { id: "o7", category: "Best International Feature", winner: true, year: 2024, mediaTitle: "The Zone of Interest", mediaType: "movie", mediaId: 4, poster: null, description: "Jonathan Glazer" },
      { id: "o8", category: "Best Animated Feature", winner: true, year: 2024, mediaTitle: "The Boy and the Heron", mediaType: "movie", mediaId: 5, poster: null, description: "Hayao Miyazaki" },
    ],
  },
  {
    id: "emmys-2024", name: "Emmy Awards", year: 2024, logo: null,
    entries: [
      { id: "e1", category: "Best Drama Series", winner: true, year: 2024, mediaTitle: "Succession", mediaType: "tv", mediaId: 10, poster: null, description: "HBO" },
      { id: "e2", category: "Best Comedy Series", winner: true, year: 2024, mediaTitle: "The Bear", mediaType: "tv", mediaId: 11, poster: null, description: "FX" },
      { id: "e3", category: "Best Limited Series", winner: true, year: 2024, mediaTitle: "Beef", mediaType: "tv", mediaId: 12, poster: null, description: "Netflix" },
      { id: "e4", category: "Best Actress in Drama", winner: true, year: 2024, mediaTitle: "Succession", mediaType: "tv", mediaId: 10, poster: null, description: "Sarah Snook" },
      { id: "e5", category: "Best Actor in Drama", winner: true, year: 2024, mediaTitle: "Succession", mediaType: "tv", mediaId: 10, poster: null, description: "Kieran Culkin" },
    ],
  },
  {
    id: "golden-globes-2024", name: "Golden Globes", year: 2024, logo: null,
    entries: [
      { id: "g1", category: "Best Drama Film", winner: true, year: 2024, mediaTitle: "Oppenheimer", mediaType: "movie", mediaId: 1, poster: null, description: "Christopher Nolan" },
      { id: "g2", category: "Best Comedy Film", winner: true, year: 2024, mediaTitle: "Poor Things", mediaType: "movie", mediaId: 2, poster: null, description: "Yorgos Lanthimos" },
      { id: "g3", category: "Best Drama Series", winner: true, year: 2024, mediaTitle: "Succession", mediaType: "tv", mediaId: 10, poster: null, description: "HBO" },
      { id: "g4", category: "Best Actress in Film", winner: true, year: 2024, mediaTitle: "Killers of the Flower Moon", mediaType: "movie", mediaId: 6, poster: null, description: "Lily Gladstone" },
    ],
  },
  {
    id: "bafta-2024", name: "BAFTA Awards", year: 2024, logo: null,
    entries: [
      { id: "b1", category: "Best Film", winner: true, year: 2024, mediaTitle: "Oppenheimer", mediaType: "movie", mediaId: 1, poster: null, description: "Christopher Nolan" },
      { id: "b2", category: "Best British Film", winner: true, year: 2024, mediaTitle: "The Zone of Interest", mediaType: "movie", mediaId: 4, poster: null, description: "Jonathan Glazer" },
      { id: "b3", category: "Best Actress", winner: true, year: 2024, mediaTitle: "Poor Things", mediaType: "movie", mediaId: 2, poster: null, description: "Emma Stone" },
    ],
  },
];

export default function AwardsPage() {
  const [search, setSearch] = useState("");
  const [expandedCeremony, setExpandedCeremony] = useState<string | null>("oscars-2024");

  const filtered = AWARDS_DATA.map((ceremony) => ({
    ...ceremony,
    entries: search
      ? ceremony.entries.filter(
          (e) =>
            e.category.toLowerCase().includes(search.toLowerCase()) ||
            e.mediaTitle.toLowerCase().includes(search.toLowerCase())
        )
      : ceremony.entries,
  })).filter((c) => c.entries.length > 0);

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Award className="w-7 h-7 text-yellow-400" />
          <h1 className="text-3xl font-bold">Awards & Nominations</h1>
        </div>
        <p className="text-white/40 mb-6">Track award winners across major ceremonies</p>

        <div className="relative mb-8 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search awards..." className="input-glass w-full pl-10"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="space-y-4">
          {filtered.map((ceremony, ci) => (
            <motion.div key={ceremony.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * 0.1 }}
              className="glass-strong rounded-2xl overflow-hidden"
            >
              <button
                onClick={() => setExpandedCeremony(expandedCeremony === ceremony.id ? null : ceremony.id)}
                className="w-full p-5 flex items-center justify-between hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div className="text-left">
                    <h2 className="font-semibold">{ceremony.name}</h2>
                    <p className="text-xs text-white/40">{ceremony.year} &bull; {ceremony.entries.length} awards</p>
                  </div>
                </div>
                <ChevronDown className={cn("w-5 h-5 text-white/30 transition-transform duration-300", expandedCeremony === ceremony.id && "rotate-180")} />
              </button>
              <div className={cn("overflow-hidden transition-all duration-300", expandedCeremony === ceremony.id ? "max-h-[5000px]" : "max-h-0")}>
                <div className="px-5 pb-5 space-y-2">
                  {ceremony.entries.map((entry, ei) => (
                    <motion.div key={entry.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: ei * 0.03 }}
                      className={cn("rounded-xl p-3 flex items-center gap-3", entry.winner ? "bg-yellow-500/10 border border-yellow-500/20" : "bg-white/[0.03]")}
                    >
                      <div className="flex-shrink-0">
                        {entry.winner ? (
                          <Medal className="w-5 h-5 text-yellow-400" />
                        ) : (
                          <Sparkles className="w-5 h-5 text-white/20" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Link href={`/${entry.mediaType}/${entry.mediaId}`} className="text-sm font-medium text-primary-light hover:text-accent transition-colors truncate">
                            {entry.mediaTitle}
                          </Link>
                          {entry.mediaType === "movie" ? <Film className="w-3 h-3 text-white/20" /> : <Monitor className="w-3 h-3 text-white/20" />}
                        </div>
                        <p className="text-xs text-white/50 mt-0.5">{entry.category}</p>
                        <p className="text-[10px] text-white/20 mt-0.5">{entry.description}</p>
                      </div>
                      {entry.winner && <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-300 font-medium">Winner</span>}
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
