"use client";

import Link from "next/link";
import { Clapperboard } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/5 mt-20">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Clapperboard className="w-6 h-6 text-primary-light" />
              <span className="text-lg font-bold bg-gradient-to-r from-primary-light via-accent to-neon-cyan bg-clip-text text-transparent">
                StreamFlix
              </span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed">
              Your premium destination for movie and TV series discovery.
              Powered by TMDb.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white/60 mb-4">Browse</h4>
            <div className="space-y-2.5">
              <Link href="/movies" className="block text-sm text-white/40 hover:text-white transition-colors">Movies</Link>
              <Link href="/tv" className="block text-sm text-white/40 hover:text-white transition-colors">TV Series</Link>
              <Link href="/discover" className="block text-sm text-white/40 hover:text-white transition-colors">Discover</Link>
              <Link href="/genres" className="block text-sm text-white/40 hover:text-white transition-colors">Genres</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white/60 mb-4">My Library</h4>
            <div className="space-y-2.5">
              <Link href="/watchlist" className="block text-sm text-white/40 hover:text-white transition-colors">Watchlist</Link>
              <Link href="/favorites" className="block text-sm text-white/40 hover:text-white transition-colors">Favorites</Link>
              <Link href="/history" className="block text-sm text-white/40 hover:text-white transition-colors">History</Link>
              <Link href="/recommendations" className="block text-sm text-white/40 hover:text-white transition-colors">Recommendations</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white/60 mb-4">Support</h4>
            <div className="space-y-2.5">
              <Link href="/settings" className="block text-sm text-white/40 hover:text-white transition-colors">Settings</Link>
              <span className="block text-sm text-white/40">Privacy Policy</span>
              <span className="block text-sm text-white/40">Terms of Service</span>
            </div>
          </div>
        </div>

        <div className="border-t border-white/5 mt-10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} StreamFlix. All rights reserved.
          </p>
          <p className="text-xs text-white/20">
            This product uses the TMDb API but is not endorsed or certified by TMDb.
          </p>
        </div>
      </div>
    </footer>
  );
}
