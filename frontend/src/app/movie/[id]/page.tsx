"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { motion } from "framer-motion";
import { moviesApi } from "@/services/endpoints";
import {
  getImageUrl, getBackdropUrl, formatRating, formatRuntime,
  formatDate, formatCurrency, truncate,
} from "@/lib/utils";
import { RatingCircle } from "@/components/ui/RatingCircle";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { CastCarousel } from "@/components/features/details/CastCarousel";
import { ContentRow } from "@/components/features/carousel/ContentRow";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { useState } from "react";
import {
  Play, BookmarkPlus, Heart, Share2, Star, Clock,
  Calendar, DollarSign, Globe, Clock as Runtime,
} from "lucide-react";
import Link from "next/link";

export default function MovieDetailPage() {
  const params = useParams();
  const id = Number(params.id);
  const [activeTab, setActiveTab] = useState("overview");

  const { data: movie, isLoading } = useQuery({
    queryKey: ["movie", id],
    queryFn: () => moviesApi.getDetails(id),
    select: (res) => res.data.data,
  });

  const { data: credits } = useQuery({
    queryKey: ["movie", id, "credits"],
    queryFn: () => moviesApi.getCredits(id),
    select: (res) => res.data.data,
  });

  const { data: videos } = useQuery({
    queryKey: ["movie", id, "videos"],
    queryFn: () => moviesApi.getVideos(id),
    select: (res) => res.data.data,
  });

  const { data: recommendations } = useQuery({
    queryKey: ["movie", id, "recommendations"],
    queryFn: () => moviesApi.getRecommendations(id),
    select: (res) => res.data.data?.results,
  });

  const { data: similar } = useQuery({
    queryKey: ["movie", id, "similar"],
    queryFn: () => moviesApi.getSimilar(id),
    select: (res) => res.data.data?.results,
  });

  if (isLoading || !movie) return <DetailSkeleton />;

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "cast", label: "Cast" },
    { id: "videos", label: "Videos" },
    { id: "similar", label: "Similar" },
    { id: "recommendations", label: "Recommendations" },
  ];

  const trailer = videos?.find(
    (v: any) => v.type === "Trailer" && v.site === "YouTube"
  );

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[60vh] sm:h-[70vh] overflow-hidden">
        <Image
          src={getBackdropUrl(movie.backdropPath) || "/images/placeholder.jpg"}
          alt={movie.title}
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-12">
          <div className="max-w-[1600px] mx-auto flex items-end gap-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="hidden sm:block w-[200px] flex-shrink-0 rounded-2xl overflow-hidden shadow-2xl"
            >
              <Image
                src={getImageUrl(movie.posterPath, "w342") || "/images/placeholder.jpg"}
                alt={movie.title}
                width={200}
                height={300}
                className="w-full aspect-[2/3] object-cover"
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex-1"
            >
              <h1 className="text-3xl sm:text-5xl font-bold mb-3">{movie.title}</h1>
              {movie.tagline && (
                <p className="text-lg text-white/50 italic mb-4">"{movie.tagline}"</p>
              )}

              <div className="flex flex-wrap items-center gap-4 mb-6">
                <RatingCircle rating={movie.voteAverage} size="md" />
                <span className="flex items-center gap-1.5 text-sm text-white/60">
                  <Calendar className="w-4 h-4" />
                  {formatDate(movie.releaseDate)}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-white/60">
                  <Runtime className="w-4 h-4" />
                  {formatRuntime(movie.runtime)}
                </span>
                {movie.genres?.map((g: any) => (
                  <Badge key={g.id} variant="primary">{g.name}</Badge>
                ))}
                <Badge variant={movie.status === "Released" ? "accent" : "outline"}>
                  {movie.status}
                </Badge>
              </div>

              <div className="flex items-center gap-3">
                <Link href="#" className="btn-primary flex items-center gap-2">
                  <Play className="w-5 h-5 fill-current" />
                  Watch Now
                </Link>
                <button className="btn-secondary p-3">
                  <BookmarkPlus className="w-5 h-5" />
                </button>
                <button className="btn-secondary p-3">
                  <Heart className="w-5 h-5" />
                </button>
                <button className="btn-secondary p-3">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-[1600px] mx-auto px-4 lg:px-8 -mt-10 relative z-10">
        <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} className="mb-8" />

        {activeTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <h2 className="text-xl font-semibold mb-3">Overview</h2>
                <p className="text-white/60 leading-relaxed text-lg">{movie.overview}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                {credits?.cast?.length > 0 && (
                  <>
                    <h2 className="text-xl font-semibold mb-4">Top Cast</h2>
                    <CastCarousel cast={credits.cast} />
                  </>
                )}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <div className="glass rounded-2xl p-6 space-y-4">
                <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider">Details</h3>
                <div className="space-y-3">
                  {movie.budget > 0 && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Budget</span>
                      <span>{formatCurrency(movie.budget)}</span>
                    </div>
                  )}
                  {movie.revenue > 0 && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Revenue</span>
                      <span>{formatCurrency(movie.revenue)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-white/50">Original Language</span>
                    <span className="uppercase">{movie.originalLanguage}</span>
                  </div>
                  {movie.homepage && (
                    <div className="flex justify-between">
                      <span className="text-white/50">Website</span>
                      <a href={movie.homepage} target="_blank" rel="noopener" className="text-primary-light hover:underline truncate max-w-[200px]">
                        Visit
                      </a>
                    </div>
                  )}
                  {movie.imdbId && (
                    <div className="flex justify-between">
                      <span className="text-white/50">IMDb</span>
                      <a href={`https://www.imdb.com/title/${movie.imdbId}`} target="_blank" rel="noopener" className="text-primary-light hover:underline">
                        View on IMDb
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {movie.productionCompanies?.length > 0 && (
                <div className="glass rounded-2xl p-6 space-y-3">
                  <h3 className="text-sm font-semibold text-white/40 uppercase tracking-wider">Production</h3>
                  {movie.productionCompanies.map((c: any) => (
                    <div key={c.id} className="flex items-center gap-3">
                      {c.logoPath && (
                        <Image src={getImageUrl(c.logoPath, "w92")} alt={c.name} width={30} height={30} className="object-contain" />
                      )}
                      <span className="text-sm">{c.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}

        {activeTab === "cast" && credits?.cast && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {credits.cast.map((member: any) => (
              <Link href={`/person/${member.id}`} key={member.id} className="glass rounded-xl p-3 text-center hover:bg-white/5 transition-colors group">
                <div className="w-20 h-20 mx-auto rounded-full overflow-hidden mb-3 bg-surface ring-2 ring-white/5 group-hover:ring-primary/50 transition-all">
                  {member.profilePath ? (
                    <Image src={getImageUrl(member.profilePath, "w185")} alt={member.name} width={80} height={80} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl text-white/20">{member.name[0]}</div>
                  )}
                </div>
                <p className="text-sm font-medium truncate">{member.name}</p>
                <p className="text-xs text-white/40 truncate">{member.character}</p>
              </Link>
            ))}
          </div>
        )}

        {activeTab === "videos" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(videos || []).slice(0, 12).map((video: any) => (
              <a
                key={video.id}
                href={`https://www.youtube.com/watch?v=${video.key}`}
                target="_blank"
                rel="noopener noreferrer"
                className="glass rounded-xl overflow-hidden group cursor-pointer"
              >
                <div className="relative aspect-video bg-surface">
                  <Image
                    src={`https://img.youtube.com/vi/${video.key}/mqdefault.jpg`}
                    alt={video.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:bg-primary/80 transition-colors">
                      <Play className="w-6 h-6 fill-white ml-1" />
                    </div>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium truncate">{video.name}</p>
                  <p className="text-xs text-white/40">{video.type}</p>
                </div>
              </a>
            ))}
          </div>
        )}

        {activeTab === "similar" && similar?.length > 0 && (
          <ContentRow title="" items={similar} />
        )}

        {activeTab === "recommendations" && recommendations?.length > 0 && (
          <ContentRow title="" items={recommendations} />
        )}
      </section>
    </div>
  );
}
