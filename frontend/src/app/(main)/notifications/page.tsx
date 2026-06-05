"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { userApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, formatDate } from "@/lib/utils";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";
import {
  Bell, Trash2, Check, CheckCheck, Settings, LogIn, X,
  Heart, Star, MessageCircle, Users, Bookmark, Film, Calendar,
} from "lucide-react";

interface Notification {
  id: string;
  type: "like" | "review" | "follow" | "recommendation" | "watchlist" | "comment" | "system";
  message: string;
  read: boolean;
  createdAt: Date;
  link?: string;
  actor?: string;
  actorAvatar?: string | null;
}

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "n1", type: "like", message: "liked your review of Dune: Part Two", read: false, createdAt: new Date(Date.now() - 1000 * 60 * 5), link: "/movie/1", actor: "MovieFan42", actorAvatar: null },
  { id: "n2", type: "follow", message: "started following you", read: false, createdAt: new Date(Date.now() - 1000 * 60 * 30), actor: "SciFiLover", actorAvatar: null },
  { id: "n3", type: "review", message: "reviewed Oppenheimer", read: false, createdAt: new Date(Date.now() - 1000 * 60 * 60), link: "/movie/2", actor: "FilmScholar", actorAvatar: null },
  { id: "n4", type: "recommendation", message: "New recommendation: Dune: Part Two is trending", read: false, createdAt: new Date(Date.now() - 1000 * 60 * 120) },
  { id: "n5", type: "comment", message: "commented on your list 'Best of 2024'", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 180), actor: "DramaQueen", actorAvatar: null },
  { id: "n6", type: "like", message: "liked your review of The Bear", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 240), link: "/tv/11", actor: "SeriesBinger", actorAvatar: null },
  { id: "n7", type: "system", message: "Welcome to Streamlix! Complete your profile", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24) },
  { id: "n8", type: "watchlist", message: "added The Last of Us to their watchlist", read: true, createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48), actor: "HorrorFan", actorAvatar: null },
];

const TYPE_ICONS: Record<string, React.ElementType> = {
  like: Heart, review: Star, follow: Users, recommendation: Film,
  watchlist: Bookmark, comment: MessageCircle, system: Bell,
};

const TYPE_COLORS: Record<string, string> = {
  like: "text-red-400", review: "text-yellow-400", follow: "text-green-400",
  recommendation: "text-primary", watchlist: "text-teal-400",
  comment: "text-purple-400", system: "text-white/40",
};

const TYPE_BG: Record<string, string> = {
  like: "bg-red-500/10", review: "bg-yellow-500/10", follow: "bg-green-500/10",
  recommendation: "bg-primary/10", watchlist: "bg-teal-500/10",
  comment: "bg-purple-500/10", system: "bg-white/5",
};

export default function NotificationsPage() {
  const { isAuthenticated } = useAuthStore();
  const [activeFilter, setActiveFilter] = useState<"all" | "unread">("all");

  const filtered = MOCK_NOTIFICATIONS.filter((n) => activeFilter === "all" || !n.read);
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Bell className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see notifications</h2>
        <p className="text-white/40 mb-6">Stay updated with activity</p>
        <button onClick={() => window.location.href = "/auth/login"} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" /> Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[800px] mx-auto px-4 lg:px-8 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Bell className="w-7 h-7 text-primary" />
              <h1 className="text-3xl font-bold">Notifications</h1>
              {unreadCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-primary/20 text-primary-light font-medium">{unreadCount} new</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-secondary text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <CheckCheck className="w-3.5 h-3.5" /> Mark All Read
            </button>
            <Link href="/settings" className="p-2 rounded-lg glass hover:bg-white/10 text-white/40 hover:text-white transition-colors">
              <Settings className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="pill-nav mb-6">
          <button onClick={() => setActiveFilter("all")} className={cn("pill-nav-item", activeFilter === "all" && "pill-nav-item-active")}>All</button>
          <button onClick={() => setActiveFilter("unread")} className={cn("pill-nav-item", activeFilter === "unread" && "pill-nav-item-active")}>
            Unread {unreadCount > 0 && <span className="ml-1.5 text-xs opacity-60">({unreadCount})</span>}
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <Bell className="w-16 h-16 mx-auto text-white/20 mb-4" />
            <p className="text-xl text-white/30">No notifications</p>
            <p className="text-white/20 mt-2">You&apos;re all caught up</p>
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map((notif, i) => {
              const Icon = TYPE_ICONS[notif.type] || Bell;
              return (
                <motion.div key={notif.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                  className={cn("rounded-xl p-4 flex items-start gap-3 transition-colors",
                    !notif.read ? "glass-strong" : "glass hover:bg-white/[0.03]"
                  )}
                >
                  <div className={cn("w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0", TYPE_BG[notif.type])}>
                    <Icon className={cn("w-4 h-4", TYPE_COLORS[notif.type])} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white/80">
                      {notif.actor && <span className="font-medium text-white">{notif.actor}</span>}
                      {notif.actor ? <span className="text-white/50"> {notif.message}</span> : notif.message}
                    </p>
                    <p className="text-xs text-white/30 mt-1">{formatDate(notif.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!notif.read && <div className="w-2 h-2 rounded-full bg-primary" />}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
