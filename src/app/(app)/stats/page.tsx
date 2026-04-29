"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";

interface DayData {
  date: string;
  dayLabel: string;
  completed: number;
  total: number;
  rate: number | null;
}

interface StatsData {
  streak: number;
  weeklyRate: number;
  dailyData: DayData[];
}

export default function StatsPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!session) return;
    fetch("/api/stats")
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  return (
    <div className="max-w-lg mx-auto px-5 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/today"
          className="w-9 h-9 rounded-full bg-slate-dark border border-slate-border flex items-center justify-center hover:border-text-dim transition-colors shrink-0"
          aria-label="Back to today"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-text-muted">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </Link>
        <h1 className="text-2xl font-bold">My stats</h1>
      </div>

      {loading ? (
        <div className="p-10 text-center text-text-dim text-sm">Loading…</div>
      ) : !stats ? (
        <div className="p-10 text-center text-text-dim text-sm">Could not load stats.</div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {/* Streak */}
            <div className="rounded-2xl bg-slate-dark border border-slate-border px-5 py-5">
              <p className="text-3xl mb-1">🔥</p>
              <p className="text-3xl font-bold text-text-primary leading-none">
                {stats.streak}
              </p>
              <p className="text-xs text-text-dim mt-1 font-medium">
                {stats.streak === 1 ? "day streak" : "day streak"}
              </p>
            </div>

            {/* Weekly rate */}
            <div className="rounded-2xl bg-slate-dark border border-slate-border px-5 py-5">
              <p className="text-3xl mb-1">📅</p>
              <p className="text-3xl font-bold text-text-primary leading-none">
                {stats.weeklyRate}%
              </p>
              <p className="text-xs text-text-dim mt-1 font-medium">this week</p>
            </div>
          </div>

          {/* 7-day bar chart */}
          <div className="rounded-2xl bg-slate-dark border border-slate-border px-5 pt-5 pb-4">
            <p className="text-sm font-semibold text-text-primary mb-4">Last 7 days</p>

            <div className="flex items-end gap-2 h-32">
              {stats.dailyData.map((day) => (
                <div key={day.date} className="flex-1 flex flex-col items-center gap-1.5">
                  {/* Bar */}
                  <div className="w-full flex flex-col justify-end" style={{ height: "96px" }}>
                    {day.total === 0 ? (
                      /* No habits scheduled — dashed outline bar */
                      <div
                        className="w-full rounded-t-md border-2 border-dashed border-slate-border"
                        style={{ height: "16px" }}
                      />
                    ) : (
                      <div
                        className="w-full rounded-t-md transition-all"
                        style={{
                          height: `${Math.max(8, ((day.rate ?? 0) / 100) * 96)}px`,
                          backgroundColor:
                            (day.rate ?? 0) === 100
                              ? "var(--color-success)"
                              : "var(--color-accent)",
                          opacity: (day.rate ?? 0) === 0 ? 0.25 : 1,
                        }}
                      />
                    )}
                  </div>

                  {/* Day label */}
                  <span className="text-xs text-text-dim font-medium">{day.dayLabel}</span>
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 pt-3 border-t border-slate-border">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-accent" />
                <span className="text-xs text-text-dim">In progress</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-success" />
                <span className="text-xs text-text-dim">100%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm border-2 border-dashed border-slate-border" />
                <span className="text-xs text-text-dim">Rest day</span>
              </div>
            </div>
          </div>

          {/* Per-day detail list */}
          <div className="mt-4 flex flex-col gap-2">
            {stats.dailyData.map((day) => (
              <div
                key={day.date}
                className="flex items-center justify-between rounded-xl bg-slate-dark border border-slate-border px-4 py-3"
              >
                <span className="text-sm font-medium text-text-muted">{day.dayLabel}</span>
                {day.total === 0 ? (
                  <span className="text-xs text-text-dim">—</span>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-dim">
                      {day.completed}/{day.total}
                    </span>
                    <span
                      className="text-xs font-semibold"
                      style={{
                        color:
                          (day.rate ?? 0) === 100
                            ? "var(--color-success)"
                            : (day.rate ?? 0) >= 50
                            ? "var(--color-accent-light)"
                            : "var(--color-text-muted)",
                      }}
                    >
                      {day.rate}%
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
