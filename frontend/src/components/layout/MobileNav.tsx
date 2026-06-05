"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll, useMotionValueEvent } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { useQuery } from "@tanstack/react-query";
import { watchlistApi } from "@/services/endpoints";
import { Home, Compass, Search, BookmarkCheck, User } from "lucide-react";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "#search", label: "Search", icon: Search, isSearch: true },
  { href: "/watchlist", label: "Watchlist", icon: BookmarkCheck },
  { href: "/profile", label: "Profile", icon: User, isProfile: true },
];

export function MobileNav() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();
  const { setSearchOpen } = useUIStore();
  const [isHidden, setIsHidden] = useState(false);
  const lastScrollY = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const diff = latest - lastScrollY.current;
    if (diff > 15) {
      setIsHidden(true);
    } else if (diff < -15) {
      setIsHidden(false);
    }
    lastScrollY.current = latest;
  });

  const { data: watchlistData } = useQuery({
    queryKey: ["watchlist"],
    queryFn: () => watchlistApi.getAll(),
    select: (res) => res.data.data,
    enabled: isAuthenticated,
  });

  const watchlistCount = watchlistData?.length || 0;

  const getProfileHref = () => (isAuthenticated ? "/profile" : "/signin");

  const isActive = (href: string) => pathname === href;

  return (
    <motion.nav
      animate={{ y: isHidden ? 100 : 0 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-2xl border-t border-white/10 safe-area-bottom"
    >
      <div className="flex items-center justify-around py-1.5">
        {tabs.map((tab) => {
          if (tab.isSearch) {
            return (
              <button
                key={tab.label}
                onClick={() => setSearchOpen(true)}
                className="flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors text-white/40 hover:text-white/70"
              >
                <Search className="w-5 h-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </button>
            );
          }

          if (tab.isProfile) {
            const href = getProfileHref();
            const active = isActive(href);
            return (
              <Link
                key={tab.label}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors relative",
                  active ? "text-primary-light" : "text-white/40 hover:text-white/70"
                )}
              >
                <User className="w-5 h-5" />
                <span className="text-[10px] font-medium">{tab.label}</span>
              </Link>
            );
          }

          const active = isActive(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-colors relative",
                active ? "text-primary-light" : "text-white/40 hover:text-white/70"
              )}
            >
              {active && (
                <motion.div
                  layoutId="mobileNavIndicator"
                  className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
              {tab.href === "/watchlist" && watchlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-3.5 px-1 text-[8px] font-bold bg-neon-pink text-white rounded-full flex items-center justify-center">
                  {watchlistCount > 9 ? "9+" : watchlistCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
