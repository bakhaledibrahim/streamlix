"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { useId } from "react";

const ratingSizeVariants = cva("relative inline-flex items-center justify-center", {
  variants: {
    size: {
      sm: "h-9 w-9",
      md: "h-12 w-12",
      lg: "h-16 w-16",
      xl: "h-20 w-20",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

interface RatingCircleProps extends VariantProps<typeof ratingSizeVariants> {
  rating: number;
  className?: string;
  showLabel?: boolean;
  pulseOnHigh?: boolean;
}

export function RatingCircle({
  rating,
  size = "md",
  className,
  showLabel = true,
  pulseOnHigh = true,
}: RatingCircleProps) {
  const uid = useId();
  const sizeMap = { sm: 36, md: 48, lg: 64, xl: 80 };
  const strokeMap = { sm: 3, md: 4, lg: 5, xl: 6 };
  const fontSizeMap = { sm: "text-[9px]", md: "text-xs", lg: "text-sm", xl: "text-base" };

  const dim = sizeMap[size!];
  const stroke = strokeMap[size!];
  const radius = (dim - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(rating / 10, 1);
  const offset = circumference - percentage * circumference;

  const highId = `gh-${uid}`;
  const midId = `gm-${uid}`;
  const lowId = `gl-${uid}`;

  const getColor = () => {
    if (rating >= 8) return `url(#${highId})`;
    if (rating >= 6) return `url(#${midId})`;
    if (rating >= 4) return `url(#${lowId})`;
    return "#EF4444";
  };

  const getGradientDefs = () => {
    if (rating >= 8)
      return (
        <linearGradient id={highId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00D4AA" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      );
    if (rating >= 6)
      return (
        <linearGradient id={midId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FFD93D" />
        </linearGradient>
      );
    if (rating >= 4)
      return (
        <linearGradient id={lowId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
      );
    return null;
  };

  return (
    <div
      className={cn(
        ratingSizeVariants({ size }),
        pulseOnHigh && rating >= 8 && "animate-pulse-glow",
        className
      )}
    >
      <svg
        width={dim}
        height={dim}
        className="transform -rotate-90"
      >
        <defs>{getGradientDefs()}</defs>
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
          stroke={getColor()}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{ strokeDasharray: circumference }}
        />
      </svg>
      {showLabel && (
        <span
          className={cn(
            "absolute font-bold text-white",
            fontSizeMap[size!]
          )}
        >
          {Math.round(rating * 10)}%
        </span>
      )}
    </div>
  );
}

export default RatingCircle;
