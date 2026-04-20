"use client";

import { motion } from "framer-motion";
import { ArrowUp, Minus, ArrowDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Priority } from "./PriorityBadge";

interface Props {
  value: Priority | null;
  onChange: (p: Priority | null) => void;
}

const OPTIONS: {
  value: Priority;
  icon: React.ElementType;
  label: string;
  className: string;
  selectedClass: string;
}[] = [
  {
    value: "high",
    icon: ArrowUp,
    label: "High",
    className: "text-red-600 bg-red-50 hover:bg-red-100 border border-red-200",
    selectedClass: "ring-2 ring-red-400 ring-offset-1",
  },
  {
    value: "medium",
    icon: Minus,
    label: "Med",
    className: "text-amber-600 bg-amber-50 hover:bg-amber-100 border border-amber-200",
    selectedClass: "ring-2 ring-amber-400 ring-offset-1",
  },
  {
    value: "low",
    icon: ArrowDown,
    label: "Low",
    className: "text-teal-600 bg-teal-50 hover:bg-teal-100 border border-teal-200",
    selectedClass: "ring-2 ring-teal-400 ring-offset-1",
  },
];

export function PriorityPicker({ value, onChange }: Props) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="overflow-hidden"
    >
      <div className="flex items-center gap-2 pt-2 pb-1">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(selected ? null : opt.value)}
              className={cn(
                "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all",
                opt.className,
                selected && opt.selectedClass
              )}
              aria-pressed={selected}
              aria-label={`${opt.label} priority`}
            >
              <Icon className="h-3 w-3" aria-hidden="true" />
              {opt.label}
            </button>
          );
        })}
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="text-xs text-gray-400 hover:text-gray-600 px-1 transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </motion.div>
  );
}
