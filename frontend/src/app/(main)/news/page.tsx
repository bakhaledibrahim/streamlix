"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn, formatDate, formatRating, getImageUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Newspaper, TrendingUp, Film, Clock, Calendar, Share2,
  Heart, MessageCircle, Bookmark, ChevronRight, Search, X,
  Eye, ArrowUpRight,
} from "lucide-react";
import toast from "react-hot-toast";

interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  imageUrl: string | null;
  category: "movie" | "tv" | "industry" | "technology";
  source: string;
  author: string;
  publishedAt: Date;
  trending: boolean;
  views: number;
}

const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: "n1", title: "Dune: Part Three Officially Announced", summary: "Denis Villeneuve confirms third installment in the Dune saga with production set to begin next year.",
    content: "", imageUrl: null, category: "movie", source: "Variety", author: "Michael Smith",
    publishedAt: new Date(Date.now() - 1000 * 60 * 30), trending: true, views: 12450,
  },
  {
    id: "n2", title: "Oppenheimer Sweeps Awards Season", summary: "Christopher Nolan's epic biographer continues its dominant run, winning at every major ceremony.",
    content: "", imageUrl: null, category: "movie", source: "Hollywood Reporter", author: "Sarah Johnson",
    publishedAt: new Date(Date.now() - 1000 * 60 * 120), trending: true, views: 8920,
  },
  {
    id: "n3", title: "The Bear Season 4: What We Know", summary: "FX's hit culinary drama returns with a new season. Here's everything we know so far.",
    content: "", imageUrl: null, category: "tv", source: "TV Guide", author: "Emily Chen",
    publishedAt: new Date(Date.now() - 1000 * 60 * 180), trending: true, views: 7230,
  },
  {
    id: "n4", title: "Netflix Announces New Streaming Tech", summary: "Platform reveals next-generation compression technology for 4K streaming at half the bandwidth.",
    content: "", imageUrl: null, category: "technology", source: "TechCrunch", author: "David Park",
    publishedAt: new Date(Date.now() - 1000 * 60 * 240), trending: false, views: 4560,
  },
  {
    id: "n5", title: "Studio Ghibli Celebrates 40 Years", summary: "The legendary animation studio marks four decades of magical storytelling with special events.",
    content: "", imageUrl: null, category: "industry", source: "Animation Magazine", author: "Yuki Tanaka",
    publishedAt: new Date(Date.now() - 1000 * 60 * 360), trending: false, views: 3890,
  },
  {
    id: "n6", title: "Succession Spin-off in Development", summary: "HBO is developing a spin-off series focused on one of the show's most popular characters.",
    content: "", imageUrl: null, category: "tv", source: "Deadline", author: "James Wilson",
    publishedAt: new Date(Date.now() - 1000 * 60 * 480), trending: true, views: 11340,
  },
  {
    id: "n7", title: "Global Box Office Reaches New Heights", summary: "2024 global box office surpasses pre-pandemic levels driven by summer blockbusters.",
    content: "", imageUrl: null, category: "industry", source: "Box Office Mojo", author: "Lisa Brown",
    publishedAt: new Date(Date.now() - 1000 * 60 * 600), trending: false, views: 5670,
  },
  {
    id: "n8", title: "AI in Filmmaking: The New Frontier", summary: "How artificial intelligence is reshaping everything from scriptwriting to VFX.",
    content: "", imageUrl: null, category: "technology", source: "Wired", author: "Alex Turner",
    publishedAt: new Date(Date.now() - 1000 * 60 * 720), trending: false, views: 2340,
  },
  {
    id: "n9", title: "Marvel Studios Phase 6 Roadmap Revealed", summary: "Kevin Feige outlines the next chapter of the MCU with several surprise announcements.",
    content: "", imageUrl: null, category: "movie", source: "Entertainment Weekly", author: "Chris Miller",
    publishedAt: new Date(Date.now() - 1000 * 60 * 900), trending: false, views: 9870,
  },
  {
    id: "n10", title: "Streaming Wars: New Players Enter the Market", summary: "Several major tech companies are launching competing streaming services in 2025.",
    content: "", imageUrl: null, category: "industry", source: "Bloomberg", author: "Robert Kim",
    publishedAt: new Date(Date.now() - 1000 * 60 * 1080), trending: false, views: 4120,
  },
  {
    id: "n11", title: "The Last of Us Season 2 Casting Updates", summary: "HBO announces new cast members joining the acclaimed post-apocalyptic series.",
    content: "", imageUrl: null, category: "tv", source: "Variety", author: "Sarah Johnson",
    publishedAt: new Date(Date.now() - 1000 * 60 * 1200), trending: false, views: 6780,
  },
  {
    id: "n12", title: "Indie Films That Defined 2024", summary: "A look at the independent films that made the biggest cultural impact this year.",
    content: "", imageUrl: null, category: "movie", source: "IndieWire", author: "Maya Patel",
    publishedAt: new Date(Date.now() - 1000 * 60 * 1440), trending: false, views: 3120,
  },
];

const CATEGORIES = [
  { id: "all", label: "All News", icon: Newspaper },
  { id: "movie", label: "Movies", icon: Film },
  { id: "tv", label: "TV Shows", icon: Eye },
  { id: "industry", label: "Industry", icon: TrendingUp },
  { id: "technology", label: "Tech", icon: ArrowUpRight },
] as const;

export default function NewsPage() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  const filtered = NEWS_ARTICLES.filter((article) => {
    const catMatch = activeCategory === "all" || article.category === activeCategory;
    const searchMatch = !search || article.title.toLowerCase().includes(search.toLowerCase()) || article.summary.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  const trendingArticles = NEWS_ARTICLES.filter((a) => a.trending);

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <Newspaper className="w-7 h-7 text-primary" />
          <h1 className="text-3xl font-bold">News</h1>
        </div>
        <p className="text-white/40 mb-6">Stay updated with the latest in entertainment</p>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="pill-nav">
            {CATEGORIES.map((cat) => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                className={cn("pill-nav-item", activeCategory === cat.id && "pill-nav-item-active")}
              >{cat.label}</button>
            ))}
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search news..." className="input-glass w-full pl-10"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {trendingArticles.slice(0, 3).map((article, i) => (
            <motion.div key={article.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass-strong rounded-2xl overflow-hidden card-hover-glow group cursor-pointer"
            >
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center relative">
                {article.imageUrl ? (
                  <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <Newspaper className="w-10 h-10 text-white/20 mx-auto mb-2" />
                    <p className="text-xs text-white/20">{article.source}</p>
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/20 text-accent font-medium flex items-center gap-1">
                    <TrendingUp className="w-2.5 h-2.5" /> Trending
                  </span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-primary-light transition-colors">{article.title}</h3>
                <p className="text-xs text-white/40 mt-1.5 line-clamp-2">{article.summary}</p>
                <div className="flex items-center justify-between mt-3 text-[10px] text-white/30">
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(article.publishedAt)}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{article.views.toLocaleString()}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <Newspaper className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-xl text-white/30">No articles found</p>
            <p className="text-white/20 mt-2">Try a different search or category</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filtered.map((article, i) => (
              <motion.div key={article.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                className="glass rounded-xl p-4 flex items-start gap-4 group hover:bg-white/[0.03] transition-colors cursor-pointer"
              >
                <div className="hidden sm:block w-24 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-primary/20 to-accent/20">
                  {article.imageUrl ? (
                    <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Newspaper className="w-5 h-5 text-white/20" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn("text-[10px] px-1.5 py-0.5 rounded font-medium",
                      article.category === "movie" ? "bg-primary/20 text-primary-light" :
                      article.category === "tv" ? "bg-purple-500/20 text-purple-400" :
                      article.category === "industry" ? "bg-green-500/20 text-green-400" :
                      "bg-blue-500/20 text-blue-400"
                    )}>{article.category}</span>
                    <span className="text-[10px] text-white/20">{article.source}</span>
                    {article.trending && <span className="text-[10px] text-accent">#trending</span>}
                  </div>
                  <h3 className="font-semibold text-sm group-hover:text-primary-light transition-colors line-clamp-1">{article.title}</h3>
                  <p className="text-xs text-white/40 mt-1 line-clamp-1">{article.summary}</p>
                  <div className="flex items-center gap-3 mt-2 text-[10px] text-white/20">
                    <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{formatDate(article.publishedAt)}</span>
                    <span className="flex items-center gap-1"><Eye className="w-2.5 h-2.5" />{article.views.toLocaleString()}</span>
                    <span>{article.author}</span>
                  </div>
                </div>
                <button onClick={() => toast.success("Article bookmarked")}
                  className="p-2 rounded-lg text-white/20 hover:text-accent transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
