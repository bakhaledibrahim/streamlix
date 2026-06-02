"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { motion } from "framer-motion";
import { peopleApi } from "@/services/endpoints";
import { getImageUrl, getProfileUrl, formatDate } from "@/lib/utils";
import { DetailSkeleton } from "@/components/ui/Skeleton";
import { Calendar, MapPin, ExternalLink, Film, Tv } from "lucide-react";
import Link from "next/link";

export default function PersonPage() {
  const params = useParams();
  const id = Number(params.id);

  const { data: person, isLoading } = useQuery({
    queryKey: ["person", id],
    queryFn: () => peopleApi.getDetails(id),
    select: (res) => res.data.data,
  });

  if (isLoading || !person) return <DetailSkeleton />;

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-8">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-surface">
            {person.profilePath ? (
              <Image src={getProfileUrl(person.profilePath)} alt={person.name} width={300} height={450} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-6xl text-white/10 font-bold">{person.name[0]}</div>
            )}
          </div>

          <div className="glass rounded-2xl p-5 space-y-3">
            <h1 className="text-2xl font-bold">{person.name}</h1>
            <p className="text-sm text-white/50">{person.knownForDepartment}</p>

            {person.birthday && (
              <div className="flex items-center gap-2 text-sm text-white/60">
                <Calendar className="w-4 h-4 text-white/30" />
                <span>{formatDate(person.birthday)}{person.deathday ? ` - ${formatDate(person.deathday)}` : ""}</span>
              </div>
            )}
            {person.placeOfBirth && (
              <div className="flex items-center gap-2 text-sm text-white/60">
                <MapPin className="w-4 h-4 text-white/30" />
                <span>{person.placeOfBirth}</span>
              </div>
            )}
            {person.homepage && (
              <a href={person.homepage} target="_blank" rel="noopener" className="flex items-center gap-2 text-sm text-primary-light hover:underline">
                <ExternalLink className="w-4 h-4" />
                Website
              </a>
            )}
            {person.imdbId && (
              <a href={`https://www.imdb.com/name/${person.imdbId}`} target="_blank" rel="noopener" className="flex items-center gap-2 text-sm text-primary-light hover:underline">
                <ExternalLink className="w-4 h-4" />
                IMDb
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-8"
        >
          <div>
            <h2 className="text-xl font-semibold mb-3">Biography</h2>
            <div className="text-white/60 leading-relaxed space-y-3">
              {person.biography ? (
                person.biography.split("\n\n").map((p: string, i: number) => (
                  <p key={i}>{p}</p>
                ))
              ) : (
                <p className="text-white/30 italic">No biography available.</p>
              )}
            </div>
          </div>

          {person.alsoKnownAs?.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Also Known As</h2>
              <div className="flex flex-wrap gap-2">
                {person.alsoKnownAs.map((name: string, i: number) => (
                  <span key={i} className="px-3 py-1.5 bg-white/5 rounded-full text-sm text-white/60">{name}</span>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
