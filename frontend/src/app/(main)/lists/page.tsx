"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn, formatDate } from "@/lib/utils";
import {
  ListMusic, Heart, Eye, EyeOff, MoreHorizontal, Edit3, Trash2,
  Plus, Share2, Lock, Globe, Clock, Film, Users, Star,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

interface UserList {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  itemCount: number;
  likes: number;
  createdAt: Date;
  tags: string[];
}

const MY_LISTS: UserList[] = [
  { id: "l1", title: "Best of 2024", description: "My favorite films released this year", isPublic: true, itemCount: 15, likes: 42, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), tags: ["2024", "favorites"] },
  { id: "l2", title: "Weekend Binge", description: "Perfect for a lazy weekend", isPublic: true, itemCount: 8, likes: 18, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), tags: ["binge", "weekend"] },
  { id: "l3", title: "Hidden Gems", description: "Underrated movies worth discovering", isPublic: false, itemCount: 12, likes: 7, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14), tags: ["underrated"] },
  { id: "l4", title: "Must Watch Sci-Fi", description: "Essential sci-fi viewing", isPublic: true, itemCount: 25, likes: 89, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30), tags: ["sci-fi", "essential"] },
  { id: "l5", title: "Date Night Movies", description: "Romantic picks for date night", isPublic: false, itemCount: 6, likes: 3, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45), tags: ["romance", "date"] },
];

const TRENDING_LISTS: UserList[] = [
  { id: "t1", title: "Top 100 Movies of All Time", description: "The definitive list", isPublic: true, itemCount: 100, likes: 1523, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60), tags: ["top", "all-time"] },
  { id: "t2", title: "Best TV Shows of 2024", description: "The year's best television", isPublic: true, itemCount: 20, likes: 892, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20), tags: ["2024", "tv"] },
  { id: "t3", title: "Underrated Gems", description: "Hidden treasures you might have missed", isPublic: true, itemCount: 30, likes: 756, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10), tags: ["underrated", "gems"] },
  { id: "t4", title: "Best Horror Movies", description: "Scariest films ever made", isPublic: true, itemCount: 50, likes: 1245, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15), tags: ["horror", "scary"] },
];

export default function ListsPage() {
  const [activeTab, setActiveTab] = useState<"mine" | "trending">("mine");

  const ListCard = ({ list, index }: { list: UserList; index: number }) => (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.4 }}
      className="glass-strong rounded-xl p-5 card-hover-glow"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center flex-shrink-0">
            <ListMusic className="w-5 h-5 text-accent" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-white/90 truncate">{list.title}</h3>
            <p className="text-xs text-white/40 line-clamp-1 mt-0.5">{list.description}</p>
          </div>
        </div>
        {list.isPublic ? <Globe className="w-4 h-4 text-primary-light/50 flex-shrink-0" /> : <Lock className="w-4 h-4 text-white/20 flex-shrink-0" />}
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3">
        {list.tags.map((tag) => (
          <span key={tag} className="text-[10px] px-2 py-0.5 rounded-md bg-white/5 text-white/40">#{tag}</span>
        ))}
      </div>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-3 text-white/30">
          <span className="flex items-center gap-1"><Film className="w-3 h-3" />{list.itemCount}</span>
          <span className="flex items-center gap-1"><Heart className="w-3 h-3" />{list.likes}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDate(list.createdAt)}</span>
        </div>
        {activeTab === "mine" && (
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded-lg hover:bg-white/10 text-white/30 hover:text-white transition-colors"><Edit3 className="w-3.5 h-3.5" /></button>
            <button className="p-1.5 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-colors"
              onClick={() => { if (confirm("Delete this list?")) toast.success("List deleted"); }}
            ><Trash2 className="w-3.5 h-3.5" /></button>
          </div>
        )}
      </div>
    </motion.div>
  );

  return (
    <div className="max-w-[1000px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <ListMusic className="w-7 h-7 text-accent" />
              <h1 className="text-3xl font-bold">Lists</h1>
            </div>
            <p className="text-white/40">Create and discover curated lists</p>
          </div>
          <button className="btn-primary flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm">
            <Plus className="w-4 h-4" /> New List
          </button>
        </div>

        <div className="pill-nav mb-8">
          <button onClick={() => setActiveTab("mine")} className={cn("pill-nav-item", activeTab === "mine" && "pill-nav-item-active")}>
            My Lists ({MY_LISTS.length})
          </button>
          <button onClick={() => setActiveTab("trending")} className={cn("pill-nav-item", activeTab === "trending" && "pill-nav-item-active")}>
            Trending ({TRENDING_LISTS.length})
          </button>
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {activeTab === "mine" && (
            MY_LISTS.length === 0 ? (
              <div className="text-center py-20 glass rounded-2xl">
                <ListMusic className="w-16 h-16 mx-auto text-white/20 mb-4" />
                <p className="text-xl text-white/30">No lists yet</p>
                <p className="text-white/20 mt-2 mb-6">Create your first curated list</p>
                <button className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl">
                  <Plus className="w-4 h-4" /> Create List
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {MY_LISTS.map((list, i) => <ListCard key={list.id} list={list} index={i} />)}
              </div>
            )
          )}
          {activeTab === "trending" && (
            <div className="grid grid-cols-1 gap-4">
              {TRENDING_LISTS.map((list, i) => <ListCard key={list.id} list={list} index={i} />)}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
