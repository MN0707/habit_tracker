"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import HabitForm, { type HabitFormData, COLORS } from "@/components/HabitForm";

export default function CreatePage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(data: HabitFormData) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Something went wrong");
      }
      router.push("/habits");
    } finally {
      setSubmitting(false);
    }
  }

  return (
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
        <h1 className="text-base font-semibold">New habit</h1>
        <Link href="/habits" className="text-sm text-accent hover:text-accent-light transition-colors">
          Cancel
        </Link>
      </div>

      <HabitForm
        initialDays={["ALL"]}
        initialColor={COLORS[0].value}
        submitLabel="Create new habit"
        submitting={submitting}
        submitIcon={
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v8M8 12h8" />
          </svg>
        }
        onSubmit={handleSubmit}
      />
    </div>
  );
}
