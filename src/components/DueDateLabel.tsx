"use client";

import { Clock, AlertCircle } from "lucide-react";

type UrgencyState = "far" | "soon" | "today" | "overdue";

function getDiffDays(dueDate: number): number {
  const now = new Date();
  const due = new Date(dueDate);
  const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  return Math.round((dueDay.getTime() - nowDay.getTime()) / (1000 * 60 * 60 * 24));
}

function formatLabel(diffDays: number, dueDate: number): { label: string; state: UrgencyState } {
  if (diffDays < 0) return { label: `${Math.abs(diffDays)}d ago`, state: "overdue" };
  if (diffDays === 0) return { label: "Today!", state: "today" };
  if (diffDays <= 2) return { label: "Due tmrw", state: "soon" };
  if (diffDays <= 7) return { label: `Due in ${diffDays}d`, state: "far" };

  const due = new Date(dueDate);
  const month = due.toLocaleString("default", { month: "short" });
  return { label: `Due ${month} ${due.getDate()}`, state: "far" };
}

interface Props {
  dueDate: number;
  completed: boolean;
}

export function DueDateLabel({ dueDate, completed }: Props) {
  if (completed) return null;

  const diffDays = getDiffDays(dueDate);
  const { label, state } = formatLabel(diffDays, dueDate);

  if (state === "overdue") {
    return (
      <span
        className="inline-flex items-center gap-0.5 text-xs font-semibold text-destructive"
        role="alert"
        aria-label={`${Math.abs(diffDays)} days overdue`}
      >
        <AlertCircle className="h-2.5 w-2.5" aria-hidden="true" />
        {label}
      </span>
    );
  }

  if (state === "today") {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
        <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-50" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-500" />
        </span>
        {label}
      </span>
    );
  }

  if (state === "soon") {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-500">
        <Clock className="h-2.5 w-2.5" aria-hidden="true" />
        {label}
      </span>
    );
  }

  return <span className="text-xs text-muted-foreground">{label}</span>;
}

export function getDueDateCardClass(dueDate: number | undefined, completed: boolean): string {
  if (!dueDate || completed) return "";
  const diff = getDiffDays(dueDate);
  if (diff < 0) return "bg-red-50/50";
  if (diff === 0) return "bg-amber-50/50";
  return "";
}

export function getDueDateAccentColor(dueDate: number | undefined, completed: boolean): string {
  if (!dueDate || completed) return "";
  const diff = getDiffDays(dueDate);
  if (diff < 0) return "bg-red-500";
  if (diff === 0) return "bg-amber-400";
  return "";
}
