"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import HabitForm, { type HabitFormData, toSelectedDays } from "@/components/HabitForm";

interface Habit {
  id: string;
  trigger: string;
  action: string;
  days: string[];
  color: string;
}

export default function EditHabitPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [habit, setHabit] = useState<Habit | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetch(`/api/habits/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("not found");
        return res.json();
      })
      .then(setHabit)
      .catch(() => setLoadError(true));
  }, [id]);

  async function handleSubmit(data: HabitFormData) {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/habits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save");
      router.push("/habits");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await fetch(`/api/habits/${id}`, { method: "DELETE" });
      router.push("/habits");
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  }

  if (loadError) {
    return (
      <div className="max-w-lg mx-auto px-5 py-16 text-center">
        <p className="text-3xl mb-3">🚫</p>
        <p className="text-text-muted text-sm font-medium mb-4">Habit not found.</p>
        <Link href="/habits" className="text-accent text-sm hover:text-accent-light transition-colors">
          Back to habits
        </Link>
      </div>
    );
  }

  if (!habit) {
    return (
      <div className="max-w-lg mx-auto px-5 py-16 text-center text-text-dim text-sm">
        Loading…
      </div>
    );
  }

  return (
    <>
      <div className="max-w-lg mx-auto px-5 py-6">
        {/* Page header */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/habits"
            className="flex items-center gap-1 text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back
          </Link>
          <h1 className="text-base font-semibold">Edit habit</h1>
          <Link href="/habits" className="text-sm text-accent hover:text-accent-light transition-colors">
            Cancel
          </Link>
        </div>

        <HabitForm
          initialTrigger={habit.trigger}
          initialAction={habit.action}
          initialDays={toSelectedDays(habit.days)}
          initialColor={habit.color}
          submitLabel="Save changes"
          submitting={submitting}
          submitIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          }
          onSubmit={handleSubmit}
        />

        {/* Delete button */}
        <button
          type="button"
          onClick={() => setShowDeleteModal(true)}
          className="w-full mt-4 rounded-2xl border border-danger/40 text-danger font-semibold py-4 text-sm transition-colors hover:bg-danger/10 flex items-center justify-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
          Delete habit
        </button>
      </div>

      {/* Delete confirmation modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm px-4 pb-24 sm:pb-0"
          onClick={() => !deleting && setShowDeleteModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-slate-dark border border-slate-border p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center">
              <p className="text-2xl mb-2">🗑️</p>
              <h2 className="font-semibold text-text-primary mb-1">Delete habit?</h2>
              <p className="text-text-muted text-sm">
                This will permanently remove &ldquo;I will {habit.action}&rdquo;. You can&rsquo;t undo this.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="flex-1 rounded-xl border border-slate-border text-text-muted font-semibold py-3 text-sm transition-colors hover:border-text-dim hover:text-text-primary disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-xl bg-danger hover:bg-danger/80 text-white font-semibold py-3 text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {deleting ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
                    </svg>
                    Deleting…
                  </>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
