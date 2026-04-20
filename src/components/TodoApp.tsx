"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Plus, Trash2, Sparkles, Flag, CalendarDays } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StreakCounter } from "./StreakCounter";
import { CelebrationOverlay } from "./CelebrationOverlay";
import { PriorityBadge, PRIORITY_CONFIG } from "./PriorityBadge";
import { PriorityPicker } from "./PriorityPicker";
import { DueDateLabel, getDueDateCardClass, getDueDateAccentColor } from "./DueDateLabel";
import type { Priority } from "./PriorityBadge";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
  priority?: Priority;
  dueDate?: number;
}

interface StreakData {
  currentStreak: number;
  lastCompletedDate: string;
  weekData: Record<string, boolean>;
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

function getYesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function getTodayDayIndex(): number {
  const day = new Date().getDay();
  return day === 0 ? 6 : day - 1; // Mon=0 … Sun=6
}

function getWeekDates(): string[] {
  const today = new Date();
  const dow = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1));
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.toISOString().split("T")[0];
  });
}

function progressGradient(pct: number): string {
  if (pct >= 100) return "from-amber-400 via-yellow-300 to-amber-400";
  if (pct >= 75) return "from-violet-500 to-pink-500";
  if (pct >= 50) return "from-violet-500 to-purple-500";
  return "from-violet-500 to-cyan-500";
}

function isMilestonePct(pct: number): boolean {
  return pct === 25 || pct === 50 || pct === 75 || pct === 100;
}

function Confetti({ x, y }: { x: number; y: number }) {
  const colors = ["#f59e0b", "#10b981", "#3b82f6", "#ec4899", "#8b5cf6", "#f97316"];
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * 360;
        const dist = 60 + Math.random() * 40;
        return (
          <motion.div
            key={i}
            className="absolute h-2 w-2 rounded-full"
            style={{ background: colors[i % colors.length], left: x, top: y }}
            initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
            animate={{
              scale: [0, 1, 0.5],
              x: Math.cos((angle * Math.PI) / 180) * dist,
              y: Math.sin((angle * Math.PI) / 180) * dist,
              opacity: [1, 1, 0],
            }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        );
      })}
    </div>
  );
}

export function TodoApp() {
  const shouldReduceMotion = useReducedMotion();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [confetti, setConfetti] = useState<{ id: string; x: number; y: number } | null>(null);
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    lastCompletedDate: "",
    weekData: {},
  });
  const [showCelebration, setShowCelebration] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState<Priority | null>(null);
  const [showPriorityPicker, setShowPriorityPicker] = useState(false);
  const [editingDueDateId, setEditingDueDateId] = useState<string | null>(null);
  const [shimmerKey, setShimmerKey] = useState(0);
  const prevPctRef = useRef<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const t = localStorage.getItem("todos");
      if (t) setTodos(JSON.parse(t));
    } catch {}
    try {
      const s = localStorage.getItem("streak");
      if (s) setStreak(JSON.parse(s));
    } catch {}
  }, []);

  // Persist todos
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // Persist streak
  useEffect(() => {
    localStorage.setItem("streak", JSON.stringify(streak));
  }, [streak]);

  const remaining = todos.filter((t) => !t.completed).length;
  const total = todos.length;
  const pct = total > 0 ? Math.round(((total - remaining) / total) * 100) : 0;

  // Streak + celebration logic
  useEffect(() => {
    if (total === 0) return;

    const today = getToday();
    const yesterday = getYesterday();

    if (remaining === 0) {
      setStreak((prev) => {
        if (prev.lastCompletedDate === today) return prev;
        const newStreak =
          prev.lastCompletedDate === yesterday ? prev.currentStreak + 1 : 1;
        return {
          currentStreak: newStreak,
          lastCompletedDate: today,
          weekData: { ...prev.weekData, [today]: true },
        };
      });

      // Rate-limited celebration (once per day)
      try {
        const stored = localStorage.getItem("celebration");
        const lastShown = stored ? JSON.parse(stored).lastShownDate : "";
        if (lastShown !== today) {
          setShowCelebration(true);
          localStorage.setItem("celebration", JSON.stringify({ lastShownDate: today }));
        }
      } catch {}
    } else {
      // Reset streak if missed a day
      setStreak((prev) => {
        if (!prev.lastCompletedDate) return prev;
        if (prev.lastCompletedDate === today || prev.lastCompletedDate === yesterday) return prev;
        if (prev.currentStreak === 0) return prev;
        return { ...prev, currentStreak: 0 };
      });
    }
  }, [todos, remaining, total]);

  // Milestone shimmer on progress bar
  useEffect(() => {
    if (isMilestonePct(pct) && pct !== prevPctRef.current) {
      setShimmerKey((k) => k + 1);
    }
    prevPctRef.current = pct;
  }, [pct]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    if (showCelebration) setShowCelebration(false);
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: Date.now(),
        priority: selectedPriority ?? undefined,
      },
      ...prev,
    ]);
    setInput("");
    setSelectedPriority(null);
    setShowPriorityPicker(false);
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const todo = todos.find((t) => t.id === id);
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    if (todo && !todo.completed && !shouldReduceMotion) {
      setConfetti({ id, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      setTimeout(() => setConfetti(null), 700);
    }
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (editingDueDateId === id) setEditingDueDateId(null);
  };

  const setDueDate = (id: string, dateStr: string) => {
    const dueDate = dateStr ? new Date(dateStr + "T00:00:00").getTime() : undefined;
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, dueDate } : t))
    );
    setEditingDueDateId(null);
  };

  // Compute week data
  const weekDates = getWeekDates();
  const weekData = weekDates.map((d) => !!streak.weekData[d]);
  const todayIndex = getTodayDayIndex();
  const gradient = progressGradient(pct);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex items-start justify-center pt-20 px-4">
      {confetti && <Confetti x={confetti.x} y={confetti.y} />}

      <div className="w-full max-w-md">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 text-center"
        >
          <div className="flex items-center justify-center gap-2 mb-1">
            <Sparkles className="h-5 w-5 text-violet-500" />
            <h1 className="text-3xl font-bold tracking-tight text-gray-900">Today</h1>
          </div>
          <p className="text-sm text-gray-500">
            {total === 0
              ? "Add something to get started"
              : remaining === 0
              ? "All done! You're amazing 🎉"
              : `${remaining} of ${total} remaining`}
          </p>
        </motion.div>

        {/* Streak counter */}
        <div className="mb-4">
          <StreakCounter streak={streak.currentStreak} weekData={weekData} todayIndex={todayIndex} />
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-5 relative h-1.5 rounded-full bg-gray-100 overflow-hidden"
          >
            <motion.div
              className={cn("h-full rounded-full bg-gradient-to-r", gradient)}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ type: "spring", stiffness: 100 }}
            />
            {/* Milestone shimmer */}
            {!shouldReduceMotion && shimmerKey > 0 && (
              <motion.div
                key={shimmerKey}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent pointer-events-none"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{ duration: 0.5, ease: "linear" }}
                aria-hidden="true"
              />
            )}
          </motion.div>
        )}

        {/* Celebration overlay */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              className="mb-5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.3 } }}
            >
              <CelebrationOverlay
                totalCount={total}
                streak={streak.currentStreak}
                onDismiss={() => setShowCelebration(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input row */}
        <div className="mb-5">
          <div className="flex gap-2">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
              placeholder="What needs to be done?"
              className="flex-1 rounded-xl border-gray-200 bg-white/80 backdrop-blur-sm shadow-sm focus-visible:ring-violet-300"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setShowPriorityPicker((v) => !v)}
              className={cn(
                "rounded-xl border-gray-200 shadow-sm transition-colors",
                selectedPriority
                  ? "bg-violet-50 border-violet-300 text-violet-600"
                  : "text-gray-400 hover:text-gray-600"
              )}
              aria-label="Set priority"
              aria-pressed={showPriorityPicker}
            >
              <Flag className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              onClick={addTodo}
              disabled={!input.trim()}
              className="rounded-xl bg-violet-600 hover:bg-violet-700 shadow-sm active:scale-95 transition-transform"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <AnimatePresence>
            {showPriorityPicker && (
              <PriorityPicker
                value={selectedPriority}
                onChange={(p) => {
                  setSelectedPriority(p);
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Todo list */}
        <AnimatePresence mode="popLayout">
          {todos.map((todo) => {
            const pConfig = todo.priority ? PRIORITY_CONFIG[todo.priority] : null;
            const dueDateCard = todo.dueDate ? getDueDateCardClass(todo.dueDate, todo.completed) : "";
            const dueDateAccent = !pConfig && todo.dueDate
              ? getDueDateAccentColor(todo.dueDate, todo.completed)
              : "";
            const accentColor = pConfig ? pConfig.accentBg : dueDateAccent;

            return (
              <motion.div
                key={todo.id}
                layout
                initial={{ opacity: 0, y: -10, scale: 0.97, rotate: -1 }}
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, x: "-100%", scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                whileHover={shouldReduceMotion ? {} : { y: -1 }}
                className={cn(
                  "group mb-2 flex items-stretch rounded-xl bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm overflow-hidden",
                  "transition-shadow duration-150 hover:shadow-md",
                  dueDateCard
                )}
              >
                {/* Priority / due-date accent bar */}
                {accentColor && (
                  <div className={cn("w-[3px] shrink-0", accentColor)} aria-hidden="true" />
                )}

                <div className="flex items-center gap-3 px-4 py-3 flex-1 min-w-0">
                  {/* Checkbox */}
                  <button
                    type="button"
                    onClick={(e) => toggleTodo(todo.id, e)}
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
                      todo.completed
                        ? "border-violet-500 bg-violet-500"
                        : "border-gray-300 hover:border-violet-400"
                    )}
                    aria-label={`Mark "${todo.text}" as ${todo.completed ? "incomplete" : "complete"}`}
                  >
                    <AnimatePresence>
                      {todo.completed && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 20 }}
                        >
                          <Check className="h-3 w-3 text-white stroke-[3]" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>

                  {/* Text + metadata */}
                  <div className="flex-1 min-w-0">
                    <span
                      className={cn(
                        "block text-sm transition-all duration-200",
                        todo.completed ? "text-gray-400 line-through" : "text-gray-800"
                      )}
                    >
                      {todo.text}
                    </span>

                    {/* Due date editor */}
                    {editingDueDateId === todo.id && (
                      <input
                        type="date"
                        autoFocus
                        defaultValue={
                          todo.dueDate
                            ? new Date(todo.dueDate).toISOString().split("T")[0]
                            : ""
                        }
                        onChange={(e) => setDueDate(todo.id, e.target.value)}
                        onBlur={(e) => setDueDate(todo.id, e.target.value)}
                        className="mt-1 text-xs border border-gray-200 rounded-md px-2 py-0.5 text-gray-600 bg-white"
                      />
                    )}

                    {/* Badges row */}
                    {!todo.completed && !editingDueDateId && (todo.priority || todo.dueDate) && (
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {todo.priority && <PriorityBadge priority={todo.priority} />}
                        {todo.dueDate && (
                          <DueDateLabel dueDate={todo.dueDate} completed={todo.completed} />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Due date calendar icon (hover) */}
                  {!todo.completed && (
                    <button
                      type="button"
                      onClick={() =>
                        setEditingDueDateId(editingDueDateId === todo.id ? null : todo.id)
                      }
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-violet-400 shrink-0"
                      aria-label={`Set due date for "${todo.text}"`}
                    >
                      <CalendarDays className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => deleteTodo(todo.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-400 shrink-0"
                    aria-label={`Delete "${todo.text}"`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Empty state */}
        {todos.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-12 text-center"
          >
            <motion.div
              animate={shouldReduceMotion ? {} : { y: [0, -4, 0] }}
              transition={{
                duration: 3,
                ease: "easeInOut",
                repeat: Infinity,
                repeatType: "mirror",
              }}
              className="mb-3"
              aria-hidden="true"
            >
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                fill="none"
                className="mx-auto"
              >
                <path
                  d="M24 6 L26.5 14 L35 14 L28.5 18.5 L31 26.5 L24 22 L17 26.5 L19.5 18.5 L13 14 L21.5 14 Z"
                  fill="#8b5cf6"
                  opacity="0.7"
                />
                <path
                  d="M11 20 L12.2 24 L16 24 L13 26.2 L14.2 30 L11 27.8 L7.8 30 L9 26.2 L6 24 L9.8 24 Z"
                  fill="#c084fc"
                  opacity="0.5"
                />
                <path
                  d="M37 22 L38.2 26 L42 26 L39 28.2 L40.2 32 L37 29.8 L33.8 32 L35 28.2 L32 26 L35.8 26 Z"
                  fill="#a78bfa"
                  opacity="0.6"
                />
              </svg>
            </motion.div>
            <p className="text-gray-400 text-sm">Your list is empty.</p>
            <p className="text-gray-300 text-xs mt-1">Add something wonderful ↑</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
