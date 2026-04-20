"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ConfettiShower } from "./ConfettiShower";

interface Props {
  totalCount: number;
  streak: number;
  onDismiss: () => void;
}

export function CelebrationOverlay({ totalCount, streak, onDismiss }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cardRef.current?.focus();

    const timer = setTimeout(onDismiss, 4000);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onDismiss();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", handleKey);
    };
  }, [onDismiss]);

  return (
    <>
      <ConfettiShower active />

      {/* Burst ring */}
      {!shouldReduceMotion && (
        <div
          className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center"
          aria-hidden="true"
        >
          <motion.div
            className="rounded-full border-4 border-violet-400"
            style={{ width: 100, height: 100 }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      )}

      {/* Hero card — inline in DOM, slides up */}
      <motion.div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-label="Celebration — all tasks complete!"
        tabIndex={-1}
        className="relative z-10 bg-gradient-to-r from-violet-600 to-cyan-500 rounded-2xl p-6 text-white text-center outline-none cursor-pointer"
        initial={{ opacity: 0, y: 16 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1, y: 0 }
            : { opacity: 1, y: 0 }
        }
        exit={{ opacity: 0, y: 8 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        onClick={onDismiss}
      >
        {/* Breathing loop after entry */}
        <motion.div
          animate={shouldReduceMotion ? {} : { scale: [1, 1.01, 1] }}
          transition={{ duration: 2, ease: "easeInOut", repeat: Infinity, repeatType: "mirror", delay: 0.6 }}
        >
          <div className="text-2xl font-bold mb-1">✨ You crushed it! ✨</div>
          <div className="text-sm opacity-90">
            All {totalCount} task{totalCount !== 1 ? "s" : ""} complete today
          </div>
          {streak > 0 && (
            <div className="mt-3 text-sm opacity-80">
              🔥 {streak}-day streak · keep it up!
            </div>
          )}
        </motion.div>
        <div className="mt-3 text-xs opacity-50">Click or press Esc to dismiss</div>
      </motion.div>
    </>
  );
}
