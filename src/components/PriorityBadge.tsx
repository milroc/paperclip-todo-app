"use client";

import { ArrowUp, Minus, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type Priority = "high" | "medium" | "low";

export const PRIORITY_CONFIG = {
  high: {
    icon: ArrowUp,
    label: "High",
    badgeClass: "bg-red-50 text-red-600 border border-red-200",
    iconClass: "text-red-500",
    accentBg: "bg-red-500",
  },
  medium: {
    icon: Minus,
    label: "Med",
    badgeClass: "bg-amber-50 text-amber-600 border border-amber-200",
    iconClass: "text-amber-500",
    accentBg: "bg-amber-400",
  },
  low: {
    icon: ArrowDown,
    label: "Low",
    badgeClass: "bg-teal-50 text-teal-600 border border-teal-200",
    iconClass: "text-teal-500",
    accentBg: "bg-teal-400",
  },
} as const;

interface Props {
  priority: Priority;
  className?: string;
}

export function PriorityBadge({ priority, className }: Props) {
  const { icon: Icon, label, badgeClass, iconClass } = PRIORITY_CONFIG[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-medium",
        badgeClass,
        className
      )}
    >
      <Icon className={cn("h-3 w-3", iconClass)} aria-hidden="true" />
      {label}
    </span>
  );
}
