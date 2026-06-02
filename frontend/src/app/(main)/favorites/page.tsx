"use client";

import { useQuery } from "@tanstack/react-query";
import { favoritesApi } from "@/services/endpoints";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { Heart, LogIn } from "lucide-react";

export default function FavoritesPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();

  const { data: items, isLoading } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoritesApi.getAll(),
    enabled: isAuthenticated,
    select: (res) => res.data.data || [],
  });

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <Heart className="w-16 h-16 text-white/20 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to see your favorites</h2>
        <p className="text-white/40 mb-6">Save your favorite movies and shows</p>
        <button onClick={() => router.push("/auth/login")} className="btn-primary flex items-center gap-2">
          <LogIn className="w-4 h-4" />
          Sign In
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <Skeleton className="h-8 w-48 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-2">My Favorites</h1>
      <p className="text-white/40 mb-8">{items.length} favorites</p>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No favorites yet</p>
          <p className="text-white/20 mt-2">Start liking movies and shows</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {items.map((item, i) => (
            <MediaCard key={item.id} item={{
              id: item.mediaId,
              mediaType: item.mediaType,
              title: item.mediaTitle || "Untitled",
              posterPath: item.mediaPoster,
              overview: "",
              voteAverage: 0,
              voteCount: 0,
              popularity: 0,
            } as any} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
