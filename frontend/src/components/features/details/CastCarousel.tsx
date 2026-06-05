"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { cn, getProfileUrl } from "@/lib/utils";
import { ChevronLeft, ChevronRight, Users } from "lucide-react";
import type { CastMember, CrewMember } from "@/types/api";

type Department = "all" | "cast" | "crew" | "directing" | "writing";

type CombinedCastMember = CastMember & {
  job?: string;
  department?: string;
};

interface CastCarouselProps {
  cast?: CastMember[];
  crew?: CrewMember[];
  title?: string;
  isLoading?: boolean;
  showDepartmentFilter?: boolean;
}

const DEPARTMENTS: { id: Department; label: string }[] = [
  { id: "all", label: "All" },
  { id: "cast", label: "Cast" },
  { id: "crew", label: "Crew" },
  { id: "directing", label: "Directors" },
  { id: "writing", label: "Writers" },
];

export function CastCarousel({
  cast = [], crew = [], title = "Cast & Crew",
  isLoading = false, showDepartmentFilter = false
}: CastCarouselProps) {
  const [activeDepartment, setActiveDepartment] = useState<Department>("all");
  const [hoveredMember, setHoveredMember] = useState<number | null>(null);

  const combined: CombinedCastMember[] = [
    ...cast.map(c => ({ ...c, department: "Acting" })),
    ...crew.map(c => ({
      id: c.id, name: c.name, character: c.job, profilePath: c.profilePath,
      order: 999, knownForDepartment: c.department, popularity: c.popularity,
      job: c.job, department: c.department
    })),
  ];

  const filtered = combined.filter(m => {
    if (activeDepartment === "all") return true;
    if (activeDepartment === "cast") return m.knownForDepartment === "Acting";
    if (activeDepartment === "crew") return m.knownForDepartment !== "Acting";
    if (activeDepartment === "directing") return m.department === "Directing";
    if (activeDepartment === "writing") return m.department === "Writing";
    return true;
  }).sort((a, b) => a.order - b.order).slice(0, 20);

  const directors = crew.filter(c => c.department === "Directing");
  const writers = crew.filter(c => c.department === "Writing");

  const scroll = useCallback((direction: "left" | "right") => {
    const container = document.getElementById("cast-carousel-scroll");
    if (!container) return;
    const scrollAmount = 300;
    container.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  }, []);

  if (isLoading) {
    return (
      <section>
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex-shrink-0 w-[130px] space-y-3">
              <div className="skeleton w-[130px] h-[130px] rounded-full" />
              <div className="skeleton h-4 w-3/4 rounded mx-auto" />
              <div className="skeleton h-3 w-1/2 rounded mx-auto" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (!cast.length && !crew.length) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-light" />
          {title}
        </h3>
        <Link
          href="#full-cast"
          className="text-sm text-white/40 hover:text-primary-light transition-colors"
        >
          Full Cast & Crew
          <ChevronRight className="w-4 h-4 inline ml-0.5" />
        </Link>
      </div>

      {showDepartmentFilter && (
        <div className="flex items-center gap-2 mb-4 overflow-x-auto scrollbar-hide">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              onClick={() => setActiveDepartment(dept.id)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-full transition-all whitespace-nowrap",
                activeDepartment === dept.id
                  ? "bg-primary/20 text-primary-light border border-primary/30"
                  : "bg-white/5 text-white/50 hover:text-white/80 border border-transparent"
              )}
            >
              {dept.label}
            </button>
          ))}
        </div>
      )}

      <div className="relative group/cast">
        <button
          onClick={() => scroll("left")}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full glass flex items-center justify-center opacity-0 group-hover/cast:opacity-100 transition-opacity"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </button>

        <div
          id="cast-carousel-scroll"
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 px-1"
        >
          {filtered.map((member, i) => (
            <Link key={`${member.id}-${member.character}-${i}`} href={`/person/${member.id}`}>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                onMouseEnter={() => setHoveredMember(member.id)}
                onMouseLeave={() => setHoveredMember(null)}
                className="flex-shrink-0 w-[130px] group/card cursor-pointer"
              >
                <div className="relative w-[130px] h-[130px] rounded-full overflow-hidden bg-surface mb-3 ring-2 ring-white/5 group-hover/card:ring-primary/50 group-hover/card:shadow-lg group-hover/card:shadow-primary/20 transition-all duration-300">
                  {member.profilePath ? (
                    <Image
                      src={getProfileUrl(member.profilePath)}
                      alt={member.name}
                      fill
                      unoptimized
                      className="object-cover group-hover/card:scale-110 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-4xl font-bold bg-gradient-to-br from-primary/30 to-accent/30 text-white/60">
                      {member.name[0]}
                    </div>
                  )}
                  <AnimatePresence>
                    {hoveredMember === member.id && member.knownForDepartment && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent pt-6 pb-2 px-3"
                      >
                        <span className="text-[10px] text-primary-light font-medium">
                          {member.department || member.knownForDepartment}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <p className="text-sm font-medium text-center truncate group-hover/card:text-primary-light transition-colors">
                  {member.name}
                </p>
                <p className="text-xs text-white/40 text-center truncate">
                  {member.character || member.job}
                </p>
              </motion.div>
            </Link>
          ))}
        </div>

        <button
          onClick={() => scroll("right")}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full glass flex items-center justify-center opacity-0 group-hover/cast:opacity-100 transition-opacity"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-4 h-4 text-white" />
        </button>
      </div>

      {(directors.length > 0 || writers.length > 0) && activeDepartment === "all" && (
        <div className="flex items-center gap-4 mt-4 text-xs text-white/40">
          {directors.length > 0 && (
            <span>
              <span className="text-white/60 font-medium">Director: </span>
              {directors.map(d => d.name).join(", ")}
            </span>
          )}
          {writers.length > 0 && (
            <span>
              <span className="text-white/60 font-medium">Writers: </span>
              {writers.map(w => w.name).join(", ")}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
