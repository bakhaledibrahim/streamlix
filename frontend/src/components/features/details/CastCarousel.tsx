"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { getProfileUrl } from "@/lib/utils";

interface CastMember {
  id: number;
  name: string;
  character: string;
  profilePath: string | null;
}

interface CastCarouselProps {
  cast: CastMember[];
}

export function CastCarousel({ cast }: CastCarouselProps) {
  if (!cast?.length) return null;

  return (
    <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
      {cast.slice(0, 20).map((member, i) => (
        <motion.div
          key={member.id}
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.03 }}
          className="flex-shrink-0 w-[130px] group cursor-pointer"
        >
          <div className="relative w-[130px] h-[130px] rounded-full overflow-hidden bg-surface mb-3 ring-2 ring-white/5 group-hover:ring-primary/50 transition-all duration-300">
            {member.profilePath ? (
              <Image
                src={getProfileUrl(member.profilePath)}
                alt={member.name}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                loading="lazy"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-white/20 text-4xl font-bold">
                {member.name[0]}
              </div>
            )}
          </div>
          <p className="text-sm font-medium text-center truncate">{member.name}</p>
          <p className="text-xs text-white/40 text-center truncate">{member.character}</p>
        </motion.div>
      ))}
    </div>
  );
}
