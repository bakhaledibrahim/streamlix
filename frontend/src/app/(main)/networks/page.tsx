"use client";

import { motion } from "framer-motion";
import { Radio, Tv } from "lucide-react";
import Link from "next/link";

interface Network {
  id: number;
  name: string;
  initials: string;
  country: string;
  countryFlag: string;
  seriesCount: number;
  gradient: string;
}

const NETWORKS: Network[] = [
  { id: 1, name: "Netflix", initials: "N", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 1800, gradient: "from-red-600 to-red-800" },
  { id: 2, name: "HBO", initials: "H", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 450, gradient: "from-gray-700 to-gray-900" },
  { id: 3, name: "Hulu", initials: "H", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 500, gradient: "from-green-600 to-green-800" },
  { id: 4, name: "Amazon Prime Video", initials: "P", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 1200, gradient: "from-blue-500 to-blue-700" },
  { id: 5, name: "Disney+", initials: "D", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 700, gradient: "from-indigo-600 to-purple-600" },
  { id: 6, name: "Apple TV+", initials: "A", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 200, gradient: "from-gray-600 to-gray-800" },
  { id: 7, name: "Paramount+", initials: "P", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 400, gradient: "from-amber-600 to-amber-800" },
  { id: 8, name: "Peacock", initials: "P", country: "US", countryFlag: "\uD83C\uDDFA\uD83C\uDDF8", seriesCount: 300, gradient: "from-emerald-600 to-emerald-800" },
];

const GRADIENTS = [
  "from-red-600 to-red-800",
  "from-gray-700 to-gray-900",
  "from-green-600 to-green-800",
  "from-blue-500 to-blue-700",
  "from-indigo-600 to-purple-600",
  "from-gray-600 to-gray-800",
  "from-amber-600 to-amber-800",
  "from-emerald-600 to-emerald-800",
];

export default function NetworksPage() {
  if (NETWORKS.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Radio className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">No networks found</h2>
        <p className="text-white/40 mb-6">TV networks will appear here</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Radio className="w-7 h-7 text-accent" />
          <h1 className="text-3xl font-bold">Networks</h1>
        </div>
        <p className="text-white/40 mb-8">TV networks and streaming services</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {NETWORKS.map((network, i) => (
            <motion.div
              key={network.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.4 }}
            >
              <Link href={`/network/${network.id}`} className="glass-strong rounded-xl p-5 card-hover-glow block h-full group">
                <div className="flex flex-col items-center text-center mb-4">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${GRADIENTS[i]} flex items-center justify-center mb-3 shadow-lg`}>
                    <span className="text-2xl font-bold text-white">{network.initials}</span>
                  </div>
                  <h3 className="font-semibold text-white/90 group-hover:text-primary-light transition-colors">{network.name}</h3>
                  <span className="text-lg mt-1">{network.countryFlag}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-white/30 justify-center">
                  <Tv className="w-3 h-3" />
                  <span>{network.seriesCount.toLocaleString()} series</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
