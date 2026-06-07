import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRating(rating: number): string {
  return (Math.round(rating * 10) / 10).toFixed(1);
}

export function formatDate(date: string | Date): string {
  if (!date) return "Unknown";
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatRuntime(minutes: number): string {
  if (!minutes) return "N/A";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

export function formatCurrency(amount: number): string {
  if (!amount) return "N/A";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumSignificantDigits: 2,
  }).format(amount);
}

let envMode: "home" | "work" = "work";

export function initEnvMode(): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => { envMode = "home"; resolve(); };
    img.onerror = () => { envMode = "work"; resolve(); };
    img.src = "https://image.tmdb.org/t/p/w92/qJ2tW6WMUDux911M1D3r0Z7xrP0.jpg";
    setTimeout(() => resolve(), 3000);
  });
}

export function getImageUrl(path: string | null, size: string = "w500"): string {
  if (!path) return "/images/placeholder.jpg";
  const fileName = path.startsWith("/") ? path.slice(1) : path;
  if (envMode === "home") {
    return `https://image.tmdb.org/t/p/${size}/${fileName}`;
  }
  const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
  return `${apiBase}/img/${size}/${fileName}`;
}

export function getBackdropUrl(path: string | null): string {
  return getImageUrl(path, "w1280");
}

export function getOriginalUrl(path: string | null): string {
  return getImageUrl(path, "original");
}

export function getProfileUrl(path: string | null): string {
  return getImageUrl(path, "w500");
}

export function getLogoUrl(path: string | null): string {
  return getImageUrl(path, "w300");
}

export function getYear(date?: string | null): string {
  if (!date) return "";
  return date.split("-")[0];
}

export function truncate(text: string, length: number): string {
  if (!text || text.length <= length) return text || "";
  return text.substring(0, length) + "...";
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

export function formatVotes(count: number): string {
  if (count >= 1_000_000_000) return `${(count / 1_000_000_000).toFixed(1)}B`;
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function getRatingColor(rating: number): string {
  if (rating >= 8) return "text-success";
  if (rating >= 6) return "text-warning";
  if (rating >= 4) return "text-orange-400";
  return "text-error";
}

export function getReadableTime(seconds: number): string {
  if (!seconds || seconds <= 0) return "0m";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

export function getRelativeTime(date: string): string {
  if (!date) return "";
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? "s" : ""} ago`;
  if (diffWeeks < 5) return `${diffWeeks} week${diffWeeks !== 1 ? "s" : ""} ago`;
  if (diffMonths < 12) return `${diffMonths} month${diffMonths !== 1 ? "s" : ""} ago`;
  return `${diffYears} year${diffYears !== 1 ? "s" : ""} ago`;
}

export function getInitials(name: string): string {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
