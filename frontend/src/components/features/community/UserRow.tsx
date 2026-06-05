"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn, getImageUrl } from "@/lib/utils";
import { Users, Film, MessageSquare, UserPlus, UserCheck } from "lucide-react";

interface UserRowProps {
  userId: number;
  username: string;
  avatar: string | null;
  followerCount: number;
  bio?: string;
  listCount?: number;
  reviewCount?: number;
  isFollowing?: boolean;
  onFollow?: (userId: number, following: boolean) => void;
  className?: string;
}

export function UserRow({
  userId, username, avatar, followerCount, bio,
  listCount = 0, reviewCount = 0, isFollowing: initialFollowing = false,
  onFollow, className
}: UserRowProps) {
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [followHover, setFollowHover] = useState(false);

  const handleFollow = () => {
    const next = !isFollowing;
    setIsFollowing(next);
    onFollow?.(userId, next);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={cn(
        "glass rounded-2xl p-4 transition-all duration-300 hover:border-white/10 group",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <Link href={`/profile/${userId}`} className="flex-shrink-0">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-gradient-to-br from-primary/30 to-accent/30 ring-2 ring-white/5 group-hover:ring-primary/30 transition-all duration-300">
            {avatar ? (
              <Image
                src={getImageUrl(avatar, "w185")}
                alt={username}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-lg font-bold text-white/60">
                {username[0].toUpperCase()}
              </div>
            )}
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <Link href={`/profile/${userId}`} className="hover:text-primary-light transition-colors">
            <h4 className="text-sm font-semibold truncate">{username}</h4>
          </Link>
          <p className="text-xs text-white/40">
            <Users className="w-3 h-3 inline mr-0.5" />
            {followerCount.toLocaleString()} followers
          </p>
          {bio && (
            <p className="text-xs text-white/50 mt-1 truncate max-w-[200px]">{bio}</p>
          )}
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-2">
            {listCount > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-white/40">
                <Film className="w-3 h-3" />
                {listCount}
              </span>
            )}
            {reviewCount > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-white/40">
                <MessageSquare className="w-3 h-3" />
                {reviewCount}
              </span>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleFollow}
            onMouseEnter={() => setFollowHover(true)}
            onMouseLeave={() => setFollowHover(false)}
            className={cn(
              "px-4 py-2 text-xs font-semibold rounded-full transition-all duration-200 flex items-center gap-1.5",
              isFollowing
                ? followHover
                  ? "bg-error/20 text-error border border-error/30"
                  : "bg-accent/10 text-accent border border-accent/20"
                : "bg-primary/20 text-primary-light border border-primary/30 hover:bg-primary/30"
            )}
          >
            {isFollowing ? (
              followHover ? (
                <>Unfollow</>
              ) : (
                <><UserCheck className="w-3.5 h-3.5" />Following</>
              )
            ) : (
              <><UserPlus className="w-3.5 h-3.5" />Follow</>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export function UserRowSkeleton() {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="flex items-center gap-3">
        <div className="skeleton w-12 h-12 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 w-28 rounded" />
          <div className="skeleton h-3 w-20 rounded" />
        </div>
        <div className="skeleton h-8 w-20 rounded-full" />
      </div>
    </div>
  );
}
