"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { peopleApi } from "@/services/endpoints";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn, getImageUrl } from "@/lib/utils";
import { Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Person {
  id: number;
  name: string;
  profilePath: string | null;
  knownForDepartment: string;
  popularity: number;
  knownFor: { title?: string; name?: string }[];
}

export default function PeoplePage() {
  const { data: people, isLoading } = useQuery({
    queryKey: ["people", "popular"],
    queryFn: () => peopleApi.getPopular(),
    select: (res) => res.data.data?.results as Person[] | undefined,
  });

  if (isLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
        <Skeleton className="h-10 w-40 mb-8" />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-3">
              <Skeleton className="w-24 h-24 rounded-full" />
              <Skeleton className="h-4 w-20 rounded" />
              <Skeleton className="h-3 w-16 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 lg:px-8 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Users className="w-6 h-6 text-primary-light" />
        <h1 className="text-3xl font-bold">People</h1>
      </div>
      <p className="text-white/40 mb-8">Popular actors, directors, and crew</p>

      {(people?.length ?? 0) === 0 ? (
        <div className="text-center py-20">
          <Users className="w-16 h-16 mx-auto text-white/20 mb-4" />
          <p className="text-xl text-white/30">No people found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {people?.map((person, i) => (
            <motion.div
              key={person.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.4 }}
            >
              <Link href={`/person/${person.id}`} className="flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-full overflow-hidden bg-white/5 mb-3 ring-2 ring-transparent group-hover:ring-primary/50 transition-all">
                  {person.profilePath ? (
                    <Image
                      src={getImageUrl(person.profilePath, "w185")}
                      alt={person.name}
                      width={96}
                      height={96}
                      unoptimized
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20 text-2xl font-bold">
                      {person.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                </div>
                <h3 className="text-sm font-medium text-white/90 truncate max-w-[120px] group-hover:text-primary-light transition-colors">
                  {person.name}
                </h3>
                <p className="text-xs text-white/40 mb-2">{person.knownForDepartment}</p>
                <div className="w-full max-w-[100px] h-1 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${Math.min(person.popularity, 100)}%` }}
                  />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
