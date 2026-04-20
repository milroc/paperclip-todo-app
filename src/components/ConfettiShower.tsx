"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Shape = "circle" | "square" | "diamond";

interface Particle {
  id: number;
  x: number;
  color: string;
  shape: Shape;
  delay: number;
  duration: number;
  rotation: number;
  endRotation: number;
}

const COLORS = ["#f59e0b", "#10b981", "#3b82f6", "#ec4899", "#8b5cf6", "#f97316"];
const SHAPES: Shape[] = ["circle", "square", "diamond"];

interface Props {
  active: boolean;
}

export function ConfettiShower({ active }: Props) {
  const shouldReduceMotion = useReducedMotion();
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!active || shouldReduceMotion) return;

    const w = typeof window !== "undefined" ? window.innerWidth : 400;
    const newParticles: Particle[] = Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * w,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      delay: Math.random() * 300,
      duration: 1200 + Math.random() * 800,
      rotation: Math.random() * 360,
      endRotation: 360 + Math.random() * 360,
    }));
    setParticles(newParticles);

    const timer = setTimeout(() => setParticles([]), 2500);
    return () => clearTimeout(timer);
  }, [active, shouldReduceMotion]);

  if (shouldReduceMotion || particles.length === 0) return null;

  const viewportH = typeof window !== "undefined" ? window.innerHeight + 20 : 800;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className={p.shape === "circle" ? "absolute h-2 w-2 rounded-full" : "absolute h-2 w-2"}
          style={{
            background: p.color,
            left: p.x,
            top: -10,
            rotate: p.rotation,
            ...(p.shape === "diamond" ? { transform: `rotate(${p.rotation}deg) rotate(45deg)` } : {}),
          }}
          animate={{
            y: viewportH,
            rotate: p.endRotation,
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: p.duration / 1000,
            delay: p.delay / 1000,
            ease: "easeIn",
          }}
        />
      ))}
    </div>
  );
}
