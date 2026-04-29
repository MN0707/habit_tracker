"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";

function getBannerMessage(total: number, completedCount: number) {
  if (total === 0) return { text: "Rest day — enjoy the break! 😌", dot: "bg-blue-400" };
  const ratio = completedCount / total;
  if (ratio === 0) return { text: "Let's build some habits today! 💪", dot: "bg-orange-400" };
  if (ratio < 0.5) return { text: "Good start, keep going! 🚀", dot: "bg-orange-400" };
  if (ratio < 1) return { text: "You're doing great! 😃", dot: "bg-orange-400" };
  return { text: "All done! You're on fire! 🔥", dot: "bg-yellow-400" };
}

interface TodayHabit {
  id: string;
  trigger: string;
  action: string;
  color: string;
  completed: boolean;
  completionId: string | null;
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

function formatToday(): string {
  const now = new Date();
  const day = ordinal(now.getDate());
  const month = now.toLocaleString("en-GB", { month: "short" });
  const weekday = now.toLocaleString("en-GB", { weekday: "long" });
  return `${day} ${month}, ${weekday}`;
}

// Darken a pastel hex color slightly for the icon circle
function darkenColor(hex: string): string {
  const map: Record<string, string> = {
    "#f9b4b4": "#f08080",
    "#b4c8f9": "#7aa3f0",
    "#b4f0dc": "#70d4b0",
    "#f9ddb4": "#f0c070",
  };
  return map[hex] ?? hex;
}

export default function TodayPage() {
  const { data: session } = useSession();
  const [habits, setHabits] = useState<TodayHabit[]>([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState<string | null>(null);

  const loadHabits = useCallback(async () => {
    try {
      const res = await fetch("/api/today");
      if (!res.ok) return;
      const data: TodayHabit[] = await res.json();
      setHabits(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) loadHabits();
  }, [session, loadHabits]);

  async function markComplete(habit: TodayHabit) {
    if (toggling) return;
    setToggling(habit.id);
    // Optimistic update
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id ? { ...h, completed: true, completionId: "pending" } : h
      )
    );
    try {
      const res = await fetch("/api/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ habitId: habit.id }),
      });
      if (res.ok) {
        const completion = await res.json();
        setHabits((prev) =>
          prev.map((h) =>
            h.id === habit.id ? { ...h, completed: true, completionId: completion.id } : h
          )
        );
      } else {
        // Revert
        setHabits((prev) =>
          prev.map((h) =>
            h.id === habit.id ? { ...h, completed: false, completionId: null } : h
          )
        );
      }
    } catch {
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habit.id ? { ...h, completed: false, completionId: null } : h
        )
      );
    } finally {
      setToggling(null);
    }
  }

  async function undoComplete(habit: TodayHabit) {
    if (!habit.completionId || habit.completionId === "pending" || toggling) return;
    setToggling(habit.id);
    // Optimistic update
    setHabits((prev) =>
      prev.map((h) =>
        h.id === habit.id ? { ...h, completed: false, completionId: null } : h
      )
    );
    try {
      const res = await fetch(`/api/completions/${habit.completionId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        // Revert
        setHabits((prev) =>
          prev.map((h) =>
            h.id === habit.id
              ? { ...h, completed: true, completionId: habit.completionId }
              : h
          )
        );
      }
    } catch {
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habit.id
            ? { ...h, completed: true, completionId: habit.completionId }
            : h
        )
      );
    } finally {
      setToggling(null);
    }
  }

  const pending = habits.filter((h) => !h.completed);
  const completed = habits.filter((h) => h.completed);
  const banner = loading ? null : getBannerMessage(habits.length, completed.length);

  return (
    <div className="max-w-lg mx-auto px-5 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold">Current habits</h1>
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

      {/* Motivational banner */}
      <div className="relative rounded-2xl bg-slate-dark border border-slate-border px-4 py-4 mb-6 overflow-hidden">
        {/* Decorative dots */}
        <span className={`absolute top-3 left-4 w-2.5 h-2.5 rounded-full ${banner?.dot ?? "bg-orange-400"} opacity-80`} />
        <span className="absolute top-2 right-12 w-1.5 h-1.5 rounded-full bg-accent opacity-60" />
        <span className="absolute bottom-3 right-6 w-2 h-2 rounded-full bg-blue-400 opacity-40" />
        <span className="absolute top-5 right-5 text-accent opacity-60 text-lg select-none">✦</span>
        {banner && (
          <p className="text-sm font-semibold text-text-primary pl-5">
            {banner.text}
          </p>
        )}
      </div>

      {loading ? (
        <div className="p-8 text-center text-text-dim text-sm">Loading…</div>
      ) : habits.length === 0 ? (
        /* Empty state */
        <div className="rounded-2xl bg-slate-dark border border-slate-border p-8 text-center">
          <p className="text-3xl mb-3">🌱</p>
          <p className="text-text-muted text-sm font-medium mb-1">No habits scheduled today</p>
          <p className="text-text-dim text-xs mb-4">
            Create a habit or assign one to today.
          </p>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-accent hover:bg-accent-light text-white text-xs font-semibold px-4 py-2 transition-colors"
          >
            Create habit
          </Link>
        </div>
      ) : (
        <>
          {/* Pending section */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-text-primary">Pending habits</span>
              <span className="text-xs text-text-dim">{formatToday()}</span>
            </div>

            {pending.length === 0 ? (
              <div className="rounded-2xl bg-slate-dark border border-slate-border p-5 text-center">
                <p className="text-2xl mb-2">🎉</p>
                <p className="text-text-muted text-sm font-medium">All done for today!</p>
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {pending.map((habit) => (
                  <li key={habit.id}>
                    <button
                      onClick={() => markComplete(habit)}
                      disabled={toggling === habit.id}
                      className="w-full text-left rounded-2xl flex items-center gap-4 px-4 py-4 active:opacity-70 transition-opacity disabled:opacity-60"
                      style={{ backgroundColor: habit.color }}
                    >
                      {/* Status icon — unticked circle */}
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: darkenColor(habit.color) + "55" }}
                      >
                        <div className="w-6 h-6 rounded-full border-2 border-gray-600/40 bg-white/50" />
                      </div>

                      {/* Text */}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-gray-800 leading-snug">
                          I will {habit.action}
                        </p>
                        <p className="text-gray-500 text-xs mt-0.5 truncate">
                          After I, {habit.trigger}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Completed section */}
          {completed.length > 0 && (
            <div>
              <div className="mb-3">
                <span className="text-sm font-semibold text-text-primary">Completed habits</span>
              </div>
              <ul className="flex flex-col gap-3">
                {completed.map((habit) => (
                  <li key={habit.id}>
                    <button
                      onClick={() => undoComplete(habit)}
                      disabled={toggling === habit.id || habit.completionId === "pending"}
                      className="w-full text-left rounded-2xl flex items-center gap-4 px-4 py-4 active:opacity-70 transition-opacity disabled:opacity-60 opacity-60"
                      style={{ backgroundColor: habit.color }}
                    >
                      {/* Green checkmark */}
                      <div className="w-10 h-10 rounded-full bg-success/20 border-2 border-success flex items-center justify-center shrink-0">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#22c55e"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>

                      {/* Strikethrough text */}
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-sm text-gray-500 leading-snug line-through">
                          I will {habit.action}
                        </p>
                        <p className="text-gray-400 text-xs mt-0.5 truncate line-through">
                          After I, {habit.trigger}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
