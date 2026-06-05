"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { cn, getLogoUrl } from "@/lib/utils";
import { ExternalLink, Film, Monitor, ShoppingCart, DollarSign, Play } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Provider {
  providerId: number;
  providerName: string;
  logoPath: string | null;
  displayPriority: number;
}

interface WatchProvidersProps {
  flatrate?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
  ads?: Provider[];
  free?: Provider[];
  link?: string;
  className?: string;
}

interface ProviderCategory {
  key: string;
  label: string;
  icon: LucideIcon;
  color: string;
  providers?: Provider[];
}

const CATEGORY_META: Record<string, { label: string; icon: LucideIcon; color: string }> = {
  flatrate: { label: "Subscription", icon: Monitor, color: "text-accent" },
  rent: { label: "Rent", icon: ShoppingCart, color: "text-primary-light" },
  buy: { label: "Buy", icon: DollarSign, color: "text-warning" },
  ads: { label: "Ads", icon: Play, color: "text-neon-cyan" },
  free: { label: "Free", icon: Film, color: "text-success" },
};

export function WatchProviders({ flatrate, rent, buy, ads, free, link, className }: WatchProvidersProps) {
  const categories: ProviderCategory[] = [
    { key: "flatrate", ...CATEGORY_META.flatrate, providers: flatrate },
    { key: "rent", ...CATEGORY_META.rent, providers: rent },
    { key: "buy", ...CATEGORY_META.buy, providers: buy },
    { key: "ads", ...CATEGORY_META.ads, providers: ads },
    { key: "free", ...CATEGORY_META.free, providers: free },
  ].filter(c => c.providers && c.providers.length > 0);

  if (categories.length === 0) {
    return (
      <div className={cn("glass rounded-2xl p-6 text-center space-y-3", className)}>
        <Film className="w-10 h-10 text-white/20 mx-auto" />
        <p className="text-sm text-white/40">Not available to stream</p>
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-primary-light hover:text-primary-light/80 transition-colors"
          >
            Check JustWatch
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className={cn("space-y-5", className)}>
      {categories.map((category, ci) => (
        <motion.div
          key={category.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: ci * 0.1 }}
        >
          <div className="flex items-center gap-2 mb-3">
            <category.icon className={cn("w-4 h-4", category.color)} />
            <h4 className="text-sm font-medium text-white/80">{category.label}</h4>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {category.providers!.map((provider, pi) => (
              <motion.div
                key={provider.providerId}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: (ci * 3 + pi) * 0.05 }}
                className="flex flex-col items-center gap-1.5 group"
              >
                <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-surface ring-1 ring-white/5 group-hover:ring-primary/30 transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/10">
                  {provider.logoPath ? (
                    <Image
                      src={getLogoUrl(provider.logoPath)}
                      alt={provider.providerName}
                      fill
                      unoptimized
                      className="object-contain p-1"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-white/40 font-medium">
                      {provider.providerName[0]}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-white/40 text-center leading-tight truncate w-full group-hover:text-white/60 transition-colors">
                  {provider.providerName}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      ))}
      {link && (
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs text-white/30 hover:text-primary-light transition-colors mt-2"
        >
          <ExternalLink className="w-3 h-3" />
          View on JustWatch
        </a>
      )}
    </div>
  );
}

export function WatchProvidersSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 2 }).map((_, ci) => (
        <div key={ci}>
          <div className="skeleton h-4 w-24 rounded mb-3" />
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
            {Array.from({ length: 6 }).map((_, pi) => (
              <div key={pi} className="flex flex-col items-center gap-1.5">
                <div className="skeleton w-12 h-12 rounded-xl" />
                <div className="skeleton h-3 w-14 rounded" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
