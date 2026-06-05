"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { peopleApi } from "@/services/endpoints";
import { getImageUrl, getProfileUrl, formatDate, formatRating, getYear, cn } from "@/lib/utils";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { GlassCard } from "@/components/ui/GlassCard";
import { MediaCard } from "@/components/features/cards/MediaCard";
import { Badge } from "@/components/ui/Badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import {
  Calendar, MapPin, Film, Tv, Star, Award, ChevronDown, ChevronUp,
  Globe, Skull, ExternalLink, Instagram, Twitter, Monitor,
} from "lucide-react";
import type { MediaItem, PersonDetails } from "@/types/api";

interface PersonCredit {
  id: number;
  title?: string;
  name?: string;
  character: string;
  posterPath: string | null;
  releaseDate?: string;
  firstAirDate?: string;
  voteAverage: number;
  voteCount: number;
  popularity: number;
  mediaType?: string;
  genreIds?: number[];
  overview?: string;
  backdropPath?: string | null;
}

interface PersonImage {
  filePath: string;
  width: number;
  height: number;
  voteAverage: number;
  voteCount: number;
}

function getAge(birthday: string, deathday?: string | null): number | null {
  const birth = new Date(birthday);
  const end = deathday ? new Date(deathday) : new Date();
  if (isNaN(birth.getTime())) return null;
  let age = end.getFullYear() - birth.getFullYear();
  const mDiff = end.getMonth() - birth.getMonth();
  if (mDiff < 0 || (mDiff === 0 && end.getDate() < birth.getDate())) age--;
  return Math.max(0, age);
}

export default function PersonPage() {
  const params = useParams();
  const id = Number(params.id);
  const [bioExpanded, setBioExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState("known-for");
  const [creditSort, setCreditSort] = useState<"year" | "rating" | "popularity">("rating");

  const { data: person, isLoading: personLoading, isError: personError } = useQuery({
    queryKey: ["person", id],
    queryFn: () => peopleApi.getDetails(id),
    select: (res) => res.data.data as PersonDetails,
  });

  const { data: movieCreditsRaw } = useQuery({
    queryKey: ["person", id, "movie-credits"],
    queryFn: () => peopleApi.getMovieCredits(id),
    select: (res) => (res.data.data?.cast || []) as PersonCredit[],
    enabled: !!person,
  });

  const { data: tvCreditsRaw } = useQuery({
    queryKey: ["person", id, "tv-credits"],
    queryFn: () => peopleApi.getTvCredits(id),
    select: (res) => (res.data.data?.cast || []) as PersonCredit[],
    enabled: !!person,
  });

  const { data: images } = useQuery({
    queryKey: ["person", id, "images"],
    queryFn: () => peopleApi.getImages(id),
    select: (res) => (res.data.data?.profiles || []) as PersonImage[],
    enabled: !!person,
  });

  const { data: externalIds } = useQuery({
    queryKey: ["person", id, "external-ids"],
    queryFn: () => peopleApi.getExternalIds(id),
    select: (res) => res.data.data as {
      imdbId?: string; facebookId?: string; instagramId?: string;
      twitterId?: string; tiktokId?: string; wikidataId?: string;
    } | undefined,
    enabled: !!person,
  });

  const movieCredits = useMemo(() => {
    if (!movieCreditsRaw) return [];
    const sorted = [...movieCreditsRaw];
    if (creditSort === "year") sorted.sort((a, b) => (parseInt(getYear(b.releaseDate)) || 0) - (parseInt(getYear(a.releaseDate)) || 0));
    else if (creditSort === "rating") sorted.sort((a, b) => b.voteAverage - a.voteAverage);
    else sorted.sort((a, b) => b.popularity - a.popularity);
    return sorted;
  }, [movieCreditsRaw, creditSort]);

  const tvCredits = useMemo(() => {
    if (!tvCreditsRaw) return [];
    const sorted = [...tvCreditsRaw];
    if (creditSort === "year") sorted.sort((a, b) => (parseInt(getYear(b.firstAirDate)) || 0) - (parseInt(getYear(a.firstAirDate)) || 0));
    else if (creditSort === "rating") sorted.sort((a, b) => b.voteAverage - a.voteAverage);
    else sorted.sort((a, b) => b.popularity - a.popularity);
    return sorted;
  }, [tvCreditsRaw, creditSort]);

  const combinedCredits = useMemo(() => {
    const movies = (movieCreditsRaw || []).map(c => ({ ...c, mediaType: c.mediaType || "movie" }));
    const tv = (tvCreditsRaw || []).map(c => ({ ...c, mediaType: c.mediaType || "tv" }));
    return [...movies, ...tv].sort((a, b) => b.popularity - a.popularity);
  }, [movieCreditsRaw, tvCreditsRaw]);

  const knownFor = combinedCredits.slice(0, 20);

  const tabs = [
    { id: "known-for", label: "Known For" },
    { id: "movies", label: `Movies${movieCredits.length > 0 ? ` (${movieCredits.length})` : ""}` },
    { id: "tv", label: `TV Shows${tvCredits.length > 0 ? ` (${tvCredits.length})` : ""}` },
    { id: "photos", label: `Photos${images?.length ? ` (${images.length})` : ""}` },
  ];

  if (personLoading) return <DetailSkeleton />;

  if (personError || !person) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl font-bold text-white/10">404</div>
          <h2 className="text-2xl font-semibold text-white">Person not found</h2>
          <p className="text-white/50">The person you are looking for does not exist or has been removed.</p>
          <Link href="/" className="btn-primary inline-block mt-4 px-6 py-3 rounded-xl">Go Home</Link>
        </div>
      </div>
    );
  }

  const age = person.birthday ? getAge(person.birthday, person.deathday) : null;
  const isDeceased = !!person.deathday;
  const popularityPercent = Math.min(Math.round(person.popularity), 100);
  const bioIsLong = person.biography.length > 500;

  return (
    <div className="min-h-screen bg-[#0B0B0F]">
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-8">
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-white/5 relative">
              {person.profilePath ? (
                <Image src={getProfileUrl(person.profilePath)} alt={person.name} fill className="object-cover" priority sizes="340px" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-6xl font-bold text-white/10">{person.name[0]}</div>
              )}
            </div>

            <GlassCard className="p-6 space-y-4">
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-white">{person.name}</h1>
                <Badge variant="primary" className="mt-2">{person.knownForDepartment}</Badge>
              </div>

              <div className="space-y-3 text-sm">
                {person.birthday && (
                  <div className="flex items-center gap-2 text-white/60">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span>
                      {formatDate(person.birthday)}
                      {isDeceased ? ` — ${formatDate(person.deathday!)}` : ""}
                    </span>
                  </div>
                )}
                {age !== null && (
                  <div className="flex items-center gap-2 text-white/60">
                    {isDeceased ? <Skull className="w-4 h-4 text-red-400" /> : <Award className="w-4 h-4 text-teal-400" />}
                    <span>{isDeceased ? `Deceased (age ${age})` : `Age ${age}`}</span>
                  </div>
                )}
                {person.placeOfBirth && (
                  <div className="flex items-center gap-2 text-white/60">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <span>{person.placeOfBirth}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs text-white/40">
                  <span>Popularity</span>
                  <span>{popularityPercent}%</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${popularityPercent}%` }} transition={{ duration: 1, ease: "easeOut" }} className="h-full rounded-full bg-gradient-to-r from-[#6C5CE7] to-[#00F0FF]" />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                {person.homepage && (
                  <a href={person.homepage} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl hover:bg-white/5 text-white/60 hover:text-teal-400 transition-all">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
                {person.imdbId && (
                  <a href={`https://www.imdb.com/name/${person.imdbId}`} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl hover:bg-white/5 text-white/60 hover:text-yellow-400 transition-all">
                    <Star className="w-5 h-5" />
                  </a>
                )}
                {externalIds?.facebookId && (
                  <a href={`https://www.facebook.com/${externalIds.facebookId}`} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl hover:bg-white/5 text-blue-400/60 hover:text-blue-400 transition-all">
                    <Monitor className="w-5 h-5" />
                  </a>
                )}
                {externalIds?.instagramId && (
                  <a href={`https://www.instagram.com/${externalIds.instagramId}`} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl hover:bg-white/5 text-pink-400/60 hover:text-pink-400 transition-all">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {externalIds?.twitterId && (
                  <a href={`https://x.com/${externalIds.twitterId}`} target="_blank" rel="noopener noreferrer" className="p-2.5 rounded-xl hover:bg-white/5 text-sky-400/60 hover:text-sky-400 transition-all">
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
              </div>
            </GlassCard>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="space-y-8">
            <div className="glass rounded-2xl p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-[#6C5CE7] rounded-full" />
                Biography
              </h2>
              {person.biography ? (
                <div>
                  <div className={cn("text-white/60 leading-relaxed space-y-3", !bioExpanded && bioIsLong && "line-clamp-6")}>
                    {person.biography.split("\n\n").map((p, i) => (<p key={i}>{p}</p>))}
                  </div>
                  {bioIsLong && (
                    <button onClick={() => setBioExpanded(!bioExpanded)} className="flex items-center gap-1.5 text-sm text-[#6C5CE7] hover:text-[#00F0FF] transition-colors mt-3">
                      {bioExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      {bioExpanded ? "Show less" : "Show more"}
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-white/30 italic">No biography available.</p>
              )}
            </div>

            {person.alsoKnownAs?.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-white mb-3">Also Known As</h2>
                <div className="flex flex-wrap gap-2">
                  {person.alsoKnownAs.map((name, i) => (
                    <span key={i} className="px-3 py-1.5 bg-white/5 rounded-full text-sm text-white/60">{name}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  {tabs.map((tab) => (
                    <TabsTrigger key={tab.id} value={tab.id}>{tab.label}</TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
              {(activeTab === "movies" || activeTab === "tv") && (
                <select value={creditSort} onChange={(e) => setCreditSort(e.target.value as any)} className="glass-select text-sm">
                  <option value="year">Sort by Year</option>
                  <option value="rating">Sort by Rating</option>
                  <option value="popularity">Sort by Popularity</option>
                </select>
              )}
            </div>

            {activeTab === "known-for" && (
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
                {knownFor.length > 0 ? (
                  knownFor.map((credit, i) => {
                    const mediaItem: MediaItem = {
                      id: credit.id,
                      title: credit.title,
                      name: credit.name,
                      posterPath: credit.posterPath,
                      backdropPath: credit.backdropPath || null,
                      voteAverage: credit.voteAverage,
                      voteCount: credit.voteCount,
                      popularity: credit.popularity,
                      releaseDate: credit.releaseDate,
                      firstAirDate: credit.firstAirDate,
                      mediaType: credit.mediaType || "movie",
                      overview: credit.overview || "",
                      genreIds: credit.genreIds,
                    };
                    return <MediaCard key={`${credit.mediaType}-${credit.id}`} item={mediaItem} size="md" index={i} />;
                  })
                ) : (
                  <p className="text-white/30 italic w-full text-center py-8">No known credits available.</p>
                )}
              </div>
            )}

            {activeTab === "movies" && (
              <div className="space-y-3">
                {movieCredits.length > 0 ? (
                  movieCredits.map((credit, i) => (
                    <motion.div key={credit.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                      <Link href={`/movie/${credit.id}`} className="glass rounded-xl p-3 flex items-center gap-4 hover:bg-white/[0.03] transition-colors group">
                        <div className="w-[50px] flex-shrink-0 text-center text-sm text-white/40 font-mono">{getYear(credit.releaseDate) || "—"}</div>
                        <div className="w-12 h-[72px] rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
                          {credit.posterPath ? (
                            <Image src={getImageUrl(credit.posterPath, "w185")} alt={credit.title || ""} width={48} height={72} className="w-full h-full object-cover" unoptimized />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/10"><Film className="w-5 h-5" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate group-hover:text-[#00F0FF] transition-colors">{credit.title || credit.name || "Untitled"}</p>
                          <p className="text-sm text-white/40 truncate">{credit.character || "Unknown Role"}</p>
                        </div>
                        <Badge variant="accent">{formatRating(credit.voteAverage)}</Badge>
                      </Link>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-white/30 italic text-center py-8">No movie credits available.</p>
                )}
              </div>
            )}

            {activeTab === "tv" && (
              <div className="space-y-3">
                {tvCredits.length > 0 ? (
                  tvCredits.map((credit, i) => (
                    <motion.div key={credit.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
                      <Link href={`/tv/${credit.id}`} className="glass rounded-xl p-3 flex items-center gap-4 hover:bg-white/[0.03] transition-colors group">
                        <div className="w-[50px] flex-shrink-0 text-center text-sm text-white/40 font-mono">{getYear(credit.firstAirDate) || "—"}</div>
                        <div className="w-12 h-[72px] rounded-lg overflow-hidden bg-white/5 flex-shrink-0">
                          {credit.posterPath ? (
                            <Image src={getImageUrl(credit.posterPath, "w185")} alt={credit.name || ""} width={48} height={72} className="w-full h-full object-cover" unoptimized />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/10"><Tv className="w-5 h-5" /></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-white truncate group-hover:text-[#00F0FF] transition-colors">{credit.name || credit.title || "Untitled"}</p>
                          <p className="text-sm text-white/40 truncate">{credit.character || "Unknown Role"}</p>
                        </div>
                        <Badge variant="accent">{formatRating(credit.voteAverage)}</Badge>
                      </Link>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-white/30 italic text-center py-8">No TV credits available.</p>
                )}
              </div>
            )}

            {activeTab === "photos" && (
              <div>
                {images && images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {images.map((img, i) => (
                      <div key={img.filePath} className="rounded-xl overflow-hidden bg-white/5 card-hover-glow">
                        <Image
                          src={getImageUrl(img.filePath, "w342")}
                          alt={`${person.name} photo ${i + 1}`}
                          width={img.width || 342}
                          height={img.height || 500}
                          className="w-full object-cover"
                          loading="lazy"
                          unoptimized
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-white/30 italic text-center py-8">No photos available.</p>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
