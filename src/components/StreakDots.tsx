"use client";

import { cn } from "@/lib/utils";

interface Props {
  weekData: boolean[];
  todayIndex: number;
  milestone?: boolean;
}

export function StreakDots({ weekData, todayIndex, milestone }: Props) {
  return (
    <div className="flex items-center gap-1" aria-hidden="true">
      {weekData.map((completed, i) => {
        const isToday = i === todayIndex;

        return (
          <div
            key={i}
            className={cn(
              "h-2 w-2 rounded-full",
              milestone
                ? completed
                  ? "bg-white"
                  : "bg-white/30"
                : completed
                ? "bg-amber-400"
                : isToday
                ? "bg-amber-100 ring-1 ring-amber-300"
                : "bg-gray-100"
            )}
          />
        );
      })}
    </div>
  );
}
