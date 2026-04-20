"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Flame, Sparkles } from "lucide-react";
import { StreakDots } from "./StreakDots";

const MILESTONES = [7, 14, 30, 100];

interface Props {
  streak: number;
  weekData: boolean[];
  todayIndex: number;
}

export function StreakCounter({ streak, weekData, todayIndex }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const isMilestone = MILESTONES.includes(streak);

  if (streak === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex items-center justify-between"
        aria-live="polite"
        aria-label="No current streak"
      >
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 rounded-full border-2 border-gray-300" aria-hidden="true" />
          <span className="text-gray-500 text-sm">Start again today</span>
        </div>
        <StreakDots weekData={weekData} todayIndex={todayIndex} />
      </motion.div>
    );
  }

  if (isMilestone) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative overflow-hidden bg-gradient-to-r from-violet-500 to-amber-400 rounded-xl px-3 py-2 flex items-center justify-between"
        aria-live="polite"
        aria-label={`Current streak: ${streak} days`}
      >
        {!shouldReduceMotion && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none"
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ duration: 0.6, ease: "linear" }}
            aria-hidden="true"
          />
        )}
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
          <span className="text-white font-bold text-sm">{streak}-day streak!</span>
          <Sparkles className="h-4 w-4 text-white" aria-hidden="true" />
        </div>
        <StreakDots weekData={weekData} todayIndex={todayIndex} milestone />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-center justify-between"
      aria-live="polite"
      aria-label={`Current streak: ${streak} days`}
    >
      <div className="flex items-center gap-2">
        <motion.div
          key={streak}
          animate={shouldReduceMotion ? {} : { scale: [1, 1.3, 1] }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          <Flame className="h-4 w-4 text-amber-500" aria-hidden="true" />
        </motion.div>
        <motion.span
          key={`label-${streak}`}
          className="text-amber-700 font-semibold text-sm"
          animate={shouldReduceMotion ? {} : { scale: [1, 1.15, 1] }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
        >
          {streak}-day streak
        </motion.span>
      </div>
      <StreakDots weekData={weekData} todayIndex={todayIndex} />
    </motion.div>
  );
}
