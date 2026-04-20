"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, Trash2, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

function Confetti({ x, y }: { x: number; y: number }) {
  const particles = Array.from({ length: 12 }, (_, i) => i);
  const colors = ["#f59e0b", "#10b981", "#3b82f6", "#ec4899", "#8b5cf6", "#f97316"];

  return (
    <div className="pointer-events-none fixed inset-0 z-50" style={{ overflow: "hidden" }}>
      {particles.map((i) => {
        const angle = (i / particles.length) * 360;
        const distance = 60 + Math.random() * 40;
        const color = colors[i % colors.length];
        return (
          <motion.div
            key={i}
            className="absolute h-2 w-2 rounded-full"
            style={{ background: color, left: x, top: y }}
            initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
            animate={{
              scale: [0, 1, 0.5],
              x: Math.cos((angle * Math.PI) / 180) * distance,
              y: Math.sin((angle * Math.PI) / 180) * distance,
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
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [confetti, setConfetti] = useState<{ id: string; x: number; y: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem("todos");
    if (stored) setTodos(JSON.parse(stored));
  }, []);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTodo = (id: string, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    const todo = todos.find((t) => t.id === id);
    if (todo && !todo.completed) {
      setConfetti({ id, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      setTimeout(() => setConfetti(null), 700);
    }
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const remaining = todos.filter((t) => !t.completed).length;
  const total = todos.length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex items-start justify-center pt-20 px-4">
      {confetti && <Confetti x={confetti.x} y={confetti.y} />}

      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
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

        {/* Progress bar */}
        {total > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 h-1.5 rounded-full bg-gray-100 overflow-hidden"
          >
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-500"
              initial={{ width: 0 }}
              animate={{ width: `${((total - remaining) / total) * 100}%` }}
              transition={{ type: "spring", stiffness: 100 }}
            />
          </motion.div>
        )}

        {/* Input */}
        <div className="flex gap-2 mb-6">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="What needs to be done?"
            className="flex-1 rounded-xl border-gray-200 bg-white/80 backdrop-blur-sm shadow-sm focus-visible:ring-violet-400"
          />
          <Button
            onClick={addTodo}
            disabled={!input.trim()}
            className="rounded-xl bg-violet-600 hover:bg-violet-700 shadow-sm"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Todo list */}
        <AnimatePresence mode="popLayout">
          {todos.map((todo) => (
            <motion.div
              key={todo.id}
              layout
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
              className="group mb-2 flex items-center gap-3 rounded-xl bg-white/80 backdrop-blur-sm border border-gray-100 px-4 py-3 shadow-sm"
            >
              {/* Checkbox */}
              <button
                onClick={(e) => toggleTodo(todo.id, e)}
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
                  todo.completed
                    ? "border-violet-500 bg-violet-500"
                    : "border-gray-300 hover:border-violet-400"
                )}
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

              {/* Text */}
              <span
                className={cn(
                  "flex-1 text-sm transition-all duration-200",
                  todo.completed
                    ? "text-gray-400 line-through"
                    : "text-gray-800"
                )}
              >
                {todo.text}
              </span>

              {/* Delete */}
              <button
                onClick={() => deleteTodo(todo.id)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>

        {todos.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-12 text-center text-gray-400 text-sm"
          >
            Your list is empty. Add a task above ↑
          </motion.div>
        )}
      </div>
    </div>
  );
}
