"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import {
  Clapperboard,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Home,
  Compass,
  Film,
  Tv,
  Flame,
  User,
  Heart,
  Bookmark,
  Settings,
  LogOut,
  Sparkles,
  Clock,
  Globe,
} from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/universes", label: "Universes", icon: Globe },
  { href: "/movies", label: "Movies", icon: Film },
  { href: "/tv", label: "TV Shows", icon: Tv },
  { href: "/animations", label: "Animations", icon: Clapperboard },
  { href: "/trending", label: "Trending", icon: Flame },
];

const userLinks = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/watchlist", label: "Watchlist", icon: Bookmark },
  { href: "/favorites", label: "Favorites", icon: Heart },
  { href: "/history", label: "History", icon: Clock },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Header() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();
  const { logout: logoutMutation } = useAuth();
  const { setSearchOpen } = useUIStore();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isProfileOpen, setProfileOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const lastScrollY = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const diff = latest - lastScrollY.current;
    if (diff > 20) {
      setIsHidden(true);
    } else if (diff < -20) {
      setIsHidden(false);
    }
    setIsCompact(latest > 80);
    lastScrollY.current = latest;
  });

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  return (
    <motion.header
      animate={{ y: isHidden ? -120 : 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 nav-blur-liquid transition-all duration-300",
        isCompact && "h-14 lg:h-16"
      )}
    >
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8">
        <div className={cn(
          "flex items-center justify-between transition-all duration-300",
          isCompact ? "h-14 lg:h-16" : "h-16 lg:h-20"
        )}>
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <Clapperboard className="w-7 h-7 lg:w-8 lg:h-8 text-primary-light" />
            <span className="text-lg lg:text-xl font-bold bg-gradient-to-r from-primary-light via-accent to-neon-cyan bg-clip-text text-transparent">
              StreamFlix
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 mx-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium rounded-full transition-colors",
                    isActive ? "text-white" : "text-white/60 hover:text-white/90"
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute inset-0 bg-white/10 rounded-full"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2.5 rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white relative group"
            >
              <Search className="w-5 h-5" />
              <kbd className="hidden lg:inline-flex absolute -bottom-4 left-1/2 -translate-x-1/2 text-[9px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                Ctrl+K
              </kbd>
            </button>

            {isAuthenticated ? (
              <>
                <button className="hidden sm:block p-2.5 rounded-full hover:bg-white/10 transition-colors text-white/70 hover:text-white relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-pink rounded-full notification-dot notification-dot-pulse" />
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 text-[9px] font-bold bg-neon-pink text-white rounded-full flex items-center justify-center">
                    3
                  </span>
                </button>

                <div className="relative hidden sm:block">
                  <button
                    onClick={() => setProfileOpen(!isProfileOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-full hover:bg-white/10 transition-colors"
                  >
                    <div className="w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm font-bold">
                      {user?.username?.[0]?.toUpperCase() || "U"}
                    </div>
                    <ChevronDown className="w-4 h-4 text-white/60" />
                  </button>

                  <AnimatePresence>
                    {isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 glass rounded-2xl p-2 shadow-2xl border border-white/10"
                      >
                        <div className="px-3 py-2 border-b border-white/5 mb-1">
                          <p className="text-sm font-medium">{user?.username}</p>
                          <p className="text-xs text-white/50">{user?.email}</p>
                        </div>
                        {userLinks.map((link) => (
                          <Link
                            key={link.href + link.label}
                            href={link.href}
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                          >
                            <link.icon className="w-4 h-4" />
                            {link.label}
                          </Link>
                        ))}
                        <hr className="my-1 border-white/5" />
                        <button
                          onClick={() => {
                            setProfileOpen(false);
                            logoutMutation();
                          }}
                          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/auth/login"
                  className="px-5 py-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="px-5 py-2 text-sm font-medium bg-primary hover:bg-primary-dark text-white rounded-full transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2.5 rounded-full hover:bg-white/10 transition-colors text-white/70"
              aria-label="Menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-white/5 bg-background/95 backdrop-blur-2xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1 max-h-[70vh] overflow-y-auto">
              <p className="px-4 py-1 text-xs font-semibold text-white/40 uppercase tracking-wider">
                Navigate
              </p>
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors",
                      isActive
                        ? "bg-primary/20 text-primary-light"
                        : "text-white/70 hover:text-white hover:bg-white/5"
                    )}
                  >
                    <link.icon className="w-5 h-5" />
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="mobileActiveDot"
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-light"
                      />
                    )}
                  </Link>
                );
              })}
              <hr className="my-2 border-white/5" />
              {isAuthenticated ? (
                <>
                  <p className="px-4 py-1 text-xs font-semibold text-white/40 uppercase tracking-wider">
                    Library
                  </p>
                  {userLinks.map((link) => (
                    <Link
                      key={link.href + link.label}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <link.icon className="w-5 h-5" />
                      {link.label}
                    </Link>
                  ))}
                  <hr className="my-2 border-white/5" />
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logoutMutation();
                    }}
                    className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    <LogOut className="w-5 h-5" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="space-y-2 px-4 pt-2">
                  <Link
                    href="/signin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center py-3 text-sm font-medium text-white/80 hover:text-white border border-white/10 rounded-xl transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-center py-3 text-sm font-medium bg-primary rounded-xl hover:bg-primary-dark transition-colors"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
