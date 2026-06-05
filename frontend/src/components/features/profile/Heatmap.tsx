"use client";

import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface HeatmapProps {
  data?: Record<string, number>;
  startDate?: Date;
  endDate?: Date;
  isLoading?: boolean;
  className?: string;
}

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getIntensity(value: number, max: number): number {
  if (max === 0) return 0;
  const ratio = value / max;
  if (ratio === 0) return 0;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function getColor(level: number): string {
  switch (level) {
    case 1: return "bg-primary/20 hover:bg-primary/30";
    case 2: return "bg-primary/40 hover:bg-primary/50";
    case 3: return "bg-primary/60 hover:bg-primary/70";
    case 4: return "bg-primary/80 hover:bg-primary/90";
    default: return "bg-white/5 hover:bg-white/10";
  }
}

function formatHeatmapDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

export function Heatmap({ data = {}, startDate, endDate, isLoading, className }: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{ date: string; value: number; x: number; y: number } | null>(null);

  const today = useMemo(() => endDate || new Date(), [endDate]);
  const start = useMemo(() => {
    const s = startDate || new Date(today);
    if (!startDate) s.setFullYear(s.getFullYear() - 1);
    return s;
  }, [startDate, today]);

  const weeks = useMemo(() => {
    const result: { date: Date; value: number; level: number }[][] = [];
    const cursor = new Date(start);
    const maxVal = Math.max(...Object.values(data), 1);

    while (cursor <= today) {
      const week: { date: Date; value: number; level: number }[] = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(cursor);
        const key = date.toISOString().split("T")[0];
        const value = data[key] || 0;
        week.push({ date, value, level: getIntensity(value, maxVal) });
        cursor.setDate(cursor.getDate() + 1);
        if (cursor > today) {
          while (week.length < 7) {
            week.push({ date: new Date(cursor), value: 0, level: 0 });
            cursor.setDate(cursor.getDate() + 1);
          }
          break;
        }
      }
      result.push(week);
    }
    return result;
  }, [data, start, today]);

  const monthLabels = useMemo(() => {
    const labels: { label: string; index: number }[] = [];
    let lastMonth = -1;
    weeks.forEach((week, wi) => {
      const month = week[0]?.date.getMonth();
      if (month !== undefined && month !== lastMonth) {
        labels.push({ label: MONTHS[month], index: wi });
        lastMonth = month;
      }
    });
    return labels;
  }, [weeks]);

  const handleMouseEnter = useCallback((date: Date, value: number, e: React.MouseEvent) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setTooltip({
      date: formatHeatmapDate(date),
      value,
      x: rect.left + rect.width / 2,
      y: rect.top - 8,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTooltip(null);
  }, []);

  if (isLoading) {
    return (
      <div className={cn("space-y-2", className)}>
        <div className="flex gap-0.5">
          {Array.from({ length: 53 }).map((_, wi) => (
            <div key={wi} className="flex flex-col gap-0.5">
              {Array.from({ length: 7 }).map((_, di) => (
                <div key={di} className="skeleton w-3 h-3 rounded-[3px]" />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const totalWatched = Object.values(data).reduce((a, b) => a + b, 0);
  const totalDays = Object.keys(data).length;

  return (
    <div className={cn("relative", className)}>
      <div className="flex items-center gap-4 mb-4 text-xs text-white/40">
        <span>{totalWatched.toLocaleString()} total views</span>
        <span>•</span>
        <span>{totalDays} days</span>
      </div>

      <div className="overflow-x-auto scrollbar-hide pb-2">
        <div className="flex gap-0.5">
          <div className="flex flex-col gap-0.5 pr-1 pt-5">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day} className="w-3 h-3 flex items-center justify-end pr-1">
                <span className="text-[8px] text-white/30">{day}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-0.5">
            {monthLabels.map(({ label, index }) => (
              <div
                key={`${label}-${index}`}
                className="text-[8px] text-white/30 absolute"
                style={{ left: `${index * 12 + 24}px`, top: -16 }}
              >
                {label}
              </div>
            ))}
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-0.5">
                {week.map((day, di) => (
                  <motion.div
                    key={`${wi}-${di}`}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: (wi * 7 + di) * 0.002 }}
                    className={cn(
                      "heatmap-cell cursor-pointer transition-colors duration-200",
                      getColor(day.level)
                    )}
                    onMouseEnter={(e) => handleMouseEnter(day.date, day.value, e)}
                    onMouseLeave={handleMouseLeave}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 mt-3 justify-end">
        <span className="text-[10px] text-white/30 mr-1">Less</span>
        {[0, 1, 2, 3, 4].map((level) => (
          <div
            key={level}
            className={cn("w-3 h-3 rounded-[3px]", getColor(level))}
          />
        ))}
        <span className="text-[10px] text-white/30 ml-1">More</span>
      </div>

      {tooltip && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed z-50 px-3 py-2 rounded-lg glass-strong shadow-xl pointer-events-none"
          style={{ left: tooltip.x, top: tooltip.y, transform: "translate(-50%, -100%)" }}
        >
          <p className="text-xs font-medium text-white whitespace-nowrap">{tooltip.date}</p>
          <p className="text-[10px] text-white/60 mt-0.5">{tooltip.value} items watched</p>
        </motion.div>
      )}
    </div>
  );
}

export function HeatmapSkeleton() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4 mb-4">
        <div className="skeleton h-4 w-32 rounded" />
        <div className="skeleton h-4 w-24 rounded" />
      </div>
      <div className="flex gap-0.5">
        {Array.from({ length: 53 }).map((_, wi) => (
          <div key={wi} className="flex flex-col gap-0.5">
            {Array.from({ length: 7 }).map((_, di) => (
              <div key={di} className="skeleton w-3 h-3 rounded-[3px]" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
