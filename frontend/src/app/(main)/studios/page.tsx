"use client";

import { motion } from "framer-motion";
import { Building2, Film } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/Skeleton";

interface Studio {
  id: number;
  name: string;
  initials: string;
  country: string;
  countryFlag: string;
  knownFor: string;
  gradient: string;
}

const STUDIOS: Studio[] = [
  { id: 174, name: "Warner Bros.", initials: "WB", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Action, Fantasy, Superhero", gradient: "from-blue-600 to-blue-800" },
  { id: 2, name: "Walt Disney Pictures", initials: "D", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Animation, Family, Adventure", gradient: "from-indigo-600 to-purple-600" },
  { id: 33, name: "Universal Pictures", initials: "U", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Horror, Comedy, Blockbusters", gradient: "from-green-600 to-green-800" },
  { id: 4, name: "Paramount Pictures", initials: "P", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Action, Sci-Fi, Drama", gradient: "from-yellow-600 to-yellow-800" },
  { id: 34, name: "Sony Pictures", initials: "S", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Comedy, Thriller, Animation", gradient: "from-red-600 to-red-800" },
  { id: 25, name: "20th Century Studios", initials: "20", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Sci-Fi, Action, Drama", gradient: "from-blue-700 to-blue-900" },
  { id: 1632, name: "Lionsgate", initials: "L", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Horror, Thriller, Action", gradient: "from-gray-700 to-gray-900" },
  { id: 236503, name: "MGM", initials: "M", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Classics, Action, Drama", gradient: "from-amber-600 to-amber-800" },
  { id: 41077, name: "A24", initials: "A", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Indie, Horror, Arthouse", gradient: "from-orange-500 to-orange-700" },
  { id: 10146, name: "Focus Features", initials: "F", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", knownFor: "Indie, Drama, Documentary", gradient: "from-teal-600 to-teal-800" },
];

const GRADIENTS = [
  "from-blue-600 to-blue-800",
  "from-indigo-600 to-purple-600",
  "from-green-600 to-green-800",
  "from-yellow-600 to-yellow-800",
  "from-red-600 to-red-800",
  "from-blue-700 to-blue-900",
  "from-gray-700 to-gray-900",
  "from-amber-600 to-amber-800",
  "from-orange-500 to-orange-700",
  "from-teal-600 to-teal-800",
];

export default function StudiosPage() {
  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Building2 className="w-7 h-7 text-accent" />
          <h1 className="text-3xl font-bold">Studios</h1>
        </div>
        <p className="text-white/40 mb-8">Major production studios</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {STUDIOS.map((studio, i) => (
            <motion.div
              key={studio.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.4 }}
            >
              <Link href={`/studio/${studio.id}`} className="glass-strong rounded-xl p-5 card-hover-glow block h-full group">
                <div className="flex flex-col items-center text-center mb-4">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${GRADIENTS[i]} flex items-center justify-center mb-3 shadow-lg`}>
                    <span className="text-2xl font-bold text-white">{studio.initials}</span>
                  </div>
                  <h3 className="font-semibold text-white/90 group-hover:text-primary-light transition-colors">{studio.name}</h3>
                  <span className="text-lg mt-1">{studio.countryFlag}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-white/30 justify-center">
                  <Film className="w-3 h-3" />
                  <span>{studio.knownFor}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
