"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clapperboard, ArrowUpToLine, Twitter, Instagram, Youtube, Film, Globe, MessageCircle } from "lucide-react";

const socialLinks = [
  { href: "#", icon: Twitter, label: "X / Twitter" },
  { href: "#", icon: Instagram, label: "Instagram" },
  { href: "#", icon: Youtube, label: "YouTube" },
  { href: "#", icon: Film, label: "Letterboxd" },
  { href: "#", icon: Globe, label: "IMDb" },
  { href: "#", icon: MessageCircle, label: "Reddit" },
];

export function Footer() {
  const [email, setEmail] = useState("");

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setEmail("");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative mt-20 border-t border-white/5">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">
          <div className="space-y-5">
            <Link href="/" className="flex items-center gap-2">
              <Clapperboard className="w-7 h-7 text-primary-light" />
              <span className="text-xl font-bold bg-gradient-to-r from-primary-light via-accent to-neon-cyan bg-clip-text text-transparent">
                StreamFlix
              </span>
            </Link>
            <p className="text-sm text-white/40 leading-relaxed max-w-xs">
              Your premium destination for movie and TV series discovery. Powered by AI recommendations and the TMDb API.
            </p>
            <div className="flex items-center gap-2.5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/40 hover:text-white transition-all hover:scale-110"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white/60 mb-5">Platform</h4>
            <div className="space-y-3">
              <Link href="/movies" className="block text-sm text-white/40 hover:text-white transition-colors">Movies</Link>
              <Link href="/tv" className="block text-sm text-white/40 hover:text-white transition-colors">TV Series</Link>
              <Link href="/discover" className="block text-sm text-white/40 hover:text-white transition-colors">Discover</Link>
              <Link href="/trending" className="block text-sm text-white/40 hover:text-white transition-colors">Trending</Link>
              <Link href="/coming-soon" className="block text-sm text-white/40 hover:text-white transition-colors">Coming Soon</Link>
              <Link href="/new-releases" className="block text-sm text-white/40 hover:text-white transition-colors">New Releases</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white/60 mb-5">Browse</h4>
            <div className="space-y-3">
              <Link href="/genres" className="block text-sm text-white/40 hover:text-white transition-colors">Genres</Link>
              <Link href="/collections" className="block text-sm text-white/40 hover:text-white transition-colors">Collections</Link>
              <Link href="/top-rated" className="block text-sm text-white/40 hover:text-white transition-colors">Top Rated</Link>
              <Link href="/awards" className="block text-sm text-white/40 hover:text-white transition-colors">Award Winners</Link>
              <Link href="/people" className="block text-sm text-white/40 hover:text-white transition-colors">Popular Actors</Link>
              <Link href="/studios" className="block text-sm text-white/40 hover:text-white transition-colors">Studios</Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white/60 mb-5">Community</h4>
            <div className="space-y-3">
              <Link href="/community" className="block text-sm text-white/40 hover:text-white transition-colors">Discussions</Link>
              <Link href="/reviews" className="block text-sm text-white/40 hover:text-white transition-colors">Reviews</Link>
              <Link href="/lists" className="block text-sm text-white/40 hover:text-white transition-colors">Lists</Link>
              <Link href="/news" className="block text-sm text-white/40 hover:text-white transition-colors">News</Link>
              <Link href="/ai-assistant" className="block text-sm text-white/40 hover:text-white transition-colors">AI Assistant</Link>
              <Link href="/settings" className="block text-sm text-white/40 hover:text-white transition-colors">Settings</Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/5">
          <form onSubmit={handleNewsletter} className="max-w-md mx-auto mb-10">
            <label className="block text-sm font-medium text-white/60 mb-2 text-center">
              Stay in the loop
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-1 input-glass text-sm"
              />
              <button type="submit" className="btn-primary text-sm px-5 whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </form>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-white/30">
              &copy; {new Date().getFullYear()} StreamFlix. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-white/30">
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
              <span>Cookie Policy</span>
              <span>Accessibility</span>
            </div>
            <p className="text-xs text-white/20">
              This product uses the TMDb API but is not endorsed or certified by TMDb.
            </p>
          </div>

          <div className="flex justify-center mt-6">
            <button
              onClick={scrollToTop}
              className="flex items-center gap-2 text-xs text-white/30 hover:text-white/60 transition-colors"
            >
              <ArrowUpToLine className="w-3.5 h-3.5" />
              Back to top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
