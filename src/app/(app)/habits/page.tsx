"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";

interface Habit {
  id: string;
  name: string;
  trigger: string;
  action: string;
  days: string[];
  color: string;
  createdAt: string;
}

type DayFilter = "ALL" | "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";

const DAY_FILTERS: { label: string; value: DayFilter }[] = [
  { label: "All days", value: "ALL" },
  { label: "Mon", value: "MON" },
  { label: "Tue", value: "TUE" },
  { label: "Wed", value: "WED" },
  { label: "Thu", value: "THU" },
  { label: "Fri", value: "FRI" },
  { label: "Sat", value: "SAT" },
  { label: "Sun", value: "SUN" },
];

export default function HabitsPage() {
  const { data: session } = useSession();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState<DayFilter>("ALL");

  useEffect(() => {
    if (!session) return;
    fetch("/api/habits")
      .then((r) => r.json())
      .then(setHabits)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const filtered =
    activeDay === "ALL"
      ? habits
      : habits.filter((h) => h.days.includes(activeDay));

  return (
    <div className="max-w-lg mx-auto px-5 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold">All habits</h1>
        <Link
          href="/stats"
          className="flex items-center gap-1.5 text-sm text-text-muted font-medium hover:text-text-primary transition-colors"
        >
          My stats
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-4 h-4"
          >
            <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 01-1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" />
          </svg>
        </Link>
      </div>

      {/* Day filter pills — horizontal scroll */}
      <div
        className="flex gap-2 overflow-x-auto pb-2 mb-6"
        style={{ scrollbarWidth: "none" }}
      >
        {DAY_FILTERS.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setActiveDay(value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors border ${
              activeDay === value
                ? "bg-white text-midnight border-white"
                : "bg-transparent text-text-muted border-slate-border hover:border-text-dim hover:text-text-primary"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="p-8 text-center text-text-dim text-sm">Loading…</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-slate-dark border border-slate-border p-8 text-center">
          <p className="text-3xl mb-3">🌱</p>
          <p className="text-text-muted text-sm font-medium mb-1">
            {habits.length === 0 ? "No habits yet" : "No habits on this day"}
          </p>
          <p className="text-text-dim text-xs mb-4">
            {habits.length === 0
              ? "Tap + to create your first habit."
              : "Try a different day or create a new habit."}
          </p>
          {habits.length === 0 && (
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-full bg-accent hover:bg-accent-light text-white text-xs font-semibold px-4 py-2 transition-colors"
            >
              Create habit
            </Link>
          )}
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((habit) => (
            <li key={habit.id}>
              <Link
                href={`/habits/${habit.id}/edit`}
                className="rounded-2xl flex items-center gap-4 px-4 py-4 active:opacity-80 transition-opacity"
                style={{ backgroundColor: habit.color }}
              >
                {/* Emoji icon in frosted circle */}
                <div className="w-11 h-11 rounded-full bg-white/50 flex items-center justify-center text-xl shrink-0 select-none">
                  😊
                </div>

                {/* Habit text */}
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-sm text-gray-800 leading-snug">
                    I will {habit.action}
                  </p>
                  <p className="text-gray-500 text-xs mt-0.5 truncate">
                    After I, {habit.trigger}
                  </p>
                </div>

                {/* Chevron */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-gray-400">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
