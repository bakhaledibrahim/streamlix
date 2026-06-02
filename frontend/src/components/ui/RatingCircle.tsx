"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RatingCircleProps {
  rating: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function RatingCircle({ rating, size = "md", className }: RatingCircleProps) {
  const sizeMap = { sm: 36, md: 48, lg: 64 };
  const strokeMap = { sm: 3, md: 4, lg: 5 };
  const fontSizeMap = { sm: "text-xs", md: "text-sm", lg: "text-base" };

  const dim = sizeMap[size];
  const stroke = strokeMap[size];
  const radius = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(rating / 10, 1);
  const offset = circumference - percentage * circumference;

  const color =
    rating >= 7 ? "#00D4AA" : rating >= 5 ? "#FFD93D" : "#FF6B6B";

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={dim} height={dim} className="transform -rotate-90">
        <circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={stroke}
          fill="none"
        />
        <motion.circle
          cx={dim / 2}
          cy={dim / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
      <span
        className={cn(
          "absolute font-bold text-white",
          fontSizeMap[size]
        )}
      >
        {Math.round(rating * 10)}%
      </span>
    </div>
  );
}
