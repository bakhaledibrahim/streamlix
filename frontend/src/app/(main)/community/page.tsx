"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { cn, formatDate, truncate } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { reviewsApi, peopleApi } from "@/services/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import Image from "next/image";
import Link from "next/link";
import {
  MessageCircle, LogIn, Star, Bookmark, ListMusic, Users,
  Clock, Quote, Film, ChevronRight, Heart, Search, X,
} from "lucide-react";
import type { Review } from "@/types/api";

type TabId = "feed" | "reviews" | "lists" | "users";

interface Activity {
  id: string;
  type: "reviewed" | "rated" | "watchlist" | "list";
  username: string;
  userAvatar: string | null;
  mediaTitle: string;
  mediaId: number;
  mediaType: "movie" | "tv";
  timestamp: Date;
  content?: string;
}

interface CuratedList {
  id: string;
  title: string;
  itemCount: number;
  creator: string;
  description: string;
  likes: number;
}

const ACTIVITIES: Activity[] = [
  { id: "a1", type: "reviewed", username: "MovieFan42", userAvatar: null, mediaTitle: "Dune: Part Two", mediaId: 1, mediaType: "movie", timestamp: new Date(Date.now() - 1000 * 60 * 15), content: "A masterpiece of modern cinema" },
  { id: "a2", type: "rated", username: "SciFiLover", userAvatar: null, mediaTitle: "Blade Runner 2049", mediaId: 2, mediaType: "movie", timestamp: new Date(Date.now() - 1000 * 60 * 45) },
  { id: "a3", type: "watchlist", username: "SeriesBinger", userAvatar: null, mediaTitle: "The Last of Us", mediaId: 3, mediaType: "tv", timestamp: new Date(Date.now() - 1000 * 60 * 120) },
  { id: "a4", type: "list", username: "CuratorMike", userAvatar: null, mediaTitle: "Best Sci-Fi Ever", mediaId: 0, mediaType: "movie", timestamp: new Date(Date.now() - 1000 * 60 * 180) },
  { id: "a5", type: "reviewed", username: "DramaQueen", userAvatar: null, mediaTitle: "Oppenheimer", mediaId: 4, mediaType: "movie", timestamp: new Date(Date.now() - 1000 * 60 * 240), content: "Brilliant storytelling" },
  { id: "a6", type: "rated", username: "HorrorFan", userAvatar: null, mediaTitle: "Hereditary", mediaId: 5, mediaType: "movie", timestamp: new Date(Date.now() - 1000 * 60 * 360) },
  { id: "a7", type: "watchlist", username: "AnimeWeeb", userAvatar: null, mediaTitle: "Attack on Titan", mediaId: 6, mediaType: "tv", timestamp: new Date(Date.now() - 1000 * 60 * 480) },
  { id: "a8", type: "list", username: "FilmScholar", userAvatar: null, mediaTitle: "Top 100 Thrillers", mediaId: 0, mediaType: "movie", timestamp: new Date(Date.now() - 1000 * 60 * 600) },
];

const CURATED_LISTS: CuratedList[] = [
  { id: "l1", title: "Best of 2024", itemCount: 25, creator: "MovieFan42", description: "The absolute best films of 2024", likes: 342 },
  { id: "l2", title: "Underrated Gems", itemCount: 15, creator: "FilmScholar", description: "Hidden treasures you might have missed", likes: 289 },
  { id: "l3", title: "Best Sci-Fi Ever", itemCount: 30, creator: "CuratorMike", description: "The greatest science fiction films of all time", likes: 567 },
  { id: "l4", title: "Top 100 Thrillers", itemCount: 100, creator: "FilmScholar", description: "The most gripping thrillers ranked", likes: 412 },
  { id: "l5", title: "Best Anime Series", itemCount: 25, creator: "AnimeWeeb", description: "Must-watch anime for every fan", likes: 178 },
  { id: "l6", title: "Hidden Gems of 2024", itemCount: 10, creator: "MovieFan42", description: "Underrated movies you might have missed", likes: 234 },
];

const ALL_USERS = [
  { id: 1, name: "MovieFan42", department: "Film Enthusiast", popularity: 95 },
  { id: 2, name: "SciFiLover", department: "Sci-Fi Expert", popularity: 88 },
  { id: 3, name: "DramaQueen", department: "Drama Critic", popularity: 82 },
  { id: 4, name: "HorrorFan", department: "Horror Specialist", popularity: 79 },
  { id: 5, name: "AnimeWeeb", department: "Anime Reviewer", popularity: 91 },
  { id: 6, name: "FilmScholar", department: "Film Historian", popularity: 97 },
  { id: 7, name: "SeriesBinger", department: "TV Addict", popularity: 85 },
  { id: 8, name: "CuratorMike", department: "List Curator", popularity: 76 },
];

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function CommunityPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("feed");
  const [userSearch, setUserSearch] = useState("");

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ["reviews", "mine"],
    queryFn: () => reviewsApi.getMine(),
    enabled: activeTab === "reviews" && isAuthenticated,
    select: (res) => (res.data?.data || []) as Review[],
  });

  const { data: people, isLoading: peopleLoading } = useQuery({
    queryKey: ["people", "popular"],
    queryFn: () => peopleApi.getPopular(),
    enabled: activeTab === "users",
    select: (res) => res.data.data?.results as { id: number; name: string; profilePath: string | null; knownForDepartment: string; popularity: number }[] | undefined,
  });

  const filteredUsers = useMemo(() => {
    const query = userSearch.toLowerCase();
    if (!query) return ALL_USERS;
    return ALL_USERS.filter((u) => u.name.toLowerCase().includes(query));
  }, [userSearch]);

  const tabs: { id: TabId; label: string }[] = [
    { id: "feed", label: "Feed" },
    { id: "reviews", label: "Reviews" },
    { id: "lists", label: "Lists" },
    { id: "users", label: "Users" },
  ];

  const renderFeed = () => {
    if (!isAuthenticated) {
      return (
        <div className="text-center py-20 glass rounded-2xl">
          <MessageCircle className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Join the community</h2>
          <p className="text-white/40 mb-6">Connect with fellow movie lovers</p>
          <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2 mx-auto">
            <LogIn className="w-4 h-4" /> Sign In
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {ACTIVITIES.map((activity, i) => (
          <motion.div key={activity.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03, duration: 0.3 }}
            className="glass rounded-xl p-4 flex items-start gap-3 hover:bg-white/5 transition-colors"
          >
            <div className={cn("w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0",
              activity.type === "reviewed" ? "bg-purple-500/20 text-purple-400" :
              activity.type === "rated" ? "bg-yellow-500/20 text-yellow-400" :
              activity.type === "watchlist" ? "bg-teal-500/20 text-teal-400" : "bg-blue-500/20 text-blue-400"
            )}>
              {activity.type === "reviewed" ? <Quote className="w-4 h-4" /> :
               activity.type === "rated" ? <Star className="w-4 h-4" /> :
               activity.type === "watchlist" ? <Bookmark className="w-4 h-4" /> : <ListMusic className="w-4 h-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white/80">
                <span className="font-medium text-white">{activity.username}</span>{" "}
                <span className="text-white/40">
                  {activity.type === "reviewed" ? "reviewed" : activity.type === "rated" ? "rated" : activity.type === "watchlist" ? "added to watchlist" : "created list"}
                </span>{" "}
                {activity.type !== "list" ? (
                  <Link href={`/${activity.mediaType === "tv" ? "tv" : "movie"}/${activity.mediaId}`} className="text-primary-light hover:text-accent transition-colors font-medium">
                    {activity.mediaTitle}
                  </Link>
                ) : (
                  <span className="text-primary-light font-medium">{activity.mediaTitle}</span>
                )}
              </p>
              {activity.content && <p className="text-xs text-white/40 mt-1 italic">&ldquo;{activity.content}&rdquo;</p>}
              <div className="flex items-center gap-1.5 mt-1.5">
                <Clock className="w-3 h-3 text-white/20" />
                <span className="text-xs text-white/30">{timeAgo(activity.timestamp)}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderReviews = () => {
    if (!isAuthenticated) {
      return (
        <div className="text-center py-20 glass rounded-2xl">
          <Quote className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <h2 className="text-xl font-semibold mb-2">Sign in to see reviews</h2>
          <p className="text-white/40 mb-6">Join the conversation</p>
          <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2 mx-auto">
            <LogIn className="w-4 h-4" /> Sign In
          </button>
        </div>
      );
    }

    if (reviewsLoading) {
      return (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => (<Skeleton key={i} className="h-28 w-full rounded-xl" />))}</div>
      );
    }

    if (!reviews || reviews.length === 0) {
      return (
        <div className="text-center py-20 glass rounded-2xl">
          <Quote className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No reviews yet</p>
          <p className="text-white/20 mt-2">Your reviews will appear here</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {reviews.map((review, i) => (
          <motion.div key={review.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.3 }}
            className="glass-strong rounded-xl p-5"
          >
            <div className="flex items-center gap-2 mb-2">
              <Link href={`/${review.mediaType}/${review.mediaId}`} className="text-sm font-medium text-primary-light hover:text-accent transition-colors">
                {review.mediaType === "tv" ? "TV Show" : "Movie"} #{review.mediaId}
              </Link>
              <div className="flex items-center gap-0.5 ml-auto">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className={cn("w-3.5 h-3.5", s < review.rating ? "text-yellow-400 fill-yellow-400" : "text-white/10")} />
                ))}
              </div>
            </div>
            <p className="text-sm text-white/70 line-clamp-3">{review.content}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="text-xs text-white/30">{formatDate(review.createdAt)}</span>
              <span className="text-xs text-white/20">by {review.username}</span>
              <button className="ml-auto text-xs text-white/30 hover:text-red-400 transition-colors flex items-center gap-1">
                <Heart className="w-3 h-3" /> Like
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderLists = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {CURATED_LISTS.map((list, i) => (
        <motion.div key={list.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.4 }}
          className="glass-strong rounded-xl p-5 card-hover-glow"
        >
          <div className="flex items-start gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center flex-shrink-0">
              <ListMusic className="w-5 h-5 text-purple-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-white/90 truncate">{list.title}</h3>
              <div className="flex items-center gap-1 text-xs text-white/30 mt-0.5">
                <Film className="w-3 h-3" /><span>{list.itemCount} items</span>
              </div>
            </div>
          </div>
          <p className="text-sm text-white/40 line-clamp-2 mb-2">{list.description}</p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-white/20">by {list.creator}</span>
            <span className="text-white/30 flex items-center gap-1"><Heart className="w-3 h-3" />{list.likes}</span>
          </div>
        </motion.div>
      ))}
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
        <input
          type="text"
          value={userSearch}
          onChange={(e) => setUserSearch(e.target.value)}
          placeholder="Search users..."
          className="input-glass w-full pl-10"
        />
        {userSearch && (
          <button onClick={() => setUserSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {peopleLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-3"><Skeleton className="w-20 h-20 rounded-full" /><Skeleton className="h-4 w-16 rounded" /></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {filteredUsers.map((person, i) => (
            <motion.div key={person.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03, duration: 0.4 }}>
              <div className="flex flex-col items-center text-center group cursor-pointer">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-white/5 mb-3 ring-2 ring-transparent group-hover:ring-primary/50 transition-all">
                  <div className="w-full h-full flex items-center justify-center text-white/20 text-xl font-bold bg-gradient-to-br from-primary/20 to-accent/20">
                    {person.name?.[0]?.toUpperCase()}
                  </div>
                </div>
                <h3 className="text-sm font-medium text-white/90 truncate max-w-[100px] group-hover:text-primary-light transition-colors">{person.name}</h3>
                <p className="text-xs text-white/40">{person.department}</p>
                <button className="mt-2 text-xs btn-accent px-3 py-1 rounded-lg">Follow</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center gap-3 mb-1">
          <MessageCircle className="w-7 h-7 text-accent" />
          <h1 className="text-3xl font-bold">Community</h1>
        </div>
        <p className="text-white/40 mb-6">Connect with fellow movie lovers</p>

        <div className="pill-nav mb-8">
          {tabs.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={cn("pill-nav-item", activeTab === tab.id && "pill-nav-item-active")}>
              {tab.label}
            </button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
          {activeTab === "feed" && renderFeed()}
          {activeTab === "reviews" && renderReviews()}
          {activeTab === "lists" && renderLists()}
          {activeTab === "users" && renderUsers()}
        </motion.div>
      </motion.div>
    </div>
  );
}
