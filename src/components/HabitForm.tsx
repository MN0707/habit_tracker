"use client";

import { useState } from "react";

const TRIGGER_SUGGESTIONS = ["brush my teeth", "have my dinner", "finish my gym", "wake up", "make coffee"];
const ACTION_SUGGESTIONS = ["meditate for 5 mins", "go for a walk", "read an article", "drink water", "journal"];

export const DAYS = [
  { label: "All days", value: "ALL" },
  { label: "Mon", value: "MON" },
  { label: "Tue", value: "TUE" },
  { label: "Wed", value: "WED" },
  { label: "Thu", value: "THU" },
  { label: "Fri", value: "FRI" },
  { label: "Sat", value: "SAT" },
  { label: "Sun", value: "SUN" },
];

export const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

export const COLORS = [
  { value: "#f9b4b4", label: "Rose" },
  { value: "#b4c8f9", label: "Blue" },
  { value: "#b4f0dc", label: "Mint" },
  { value: "#f9ddb4", label: "Peach" },
];

export interface HabitFormData {
  trigger: string;
  action: string;
  days: string[];
  color: string;
}

interface HabitFormProps {
  initialTrigger?: string;
  initialAction?: string;
  /** Array of DB day codes (e.g. ["MON","TUE"]) or ["ALL"] */
  initialDays?: string[];
  initialColor?: string;
  submitLabel: string;
  submitting: boolean;
  submitIcon?: React.ReactNode;
  onSubmit: (data: HabitFormData) => Promise<void>;
}

/** Converts a DB days array to the internal selectedDays representation. */
export function toSelectedDays(dbDays: string[]): string[] {
  if (dbDays.length === 0) return [];
  if (dbDays.length === WEEKDAYS.length) return ["ALL"];
  return dbDays;
}

/** Expands "ALL" into all weekday codes. */
export function toEffectiveDays(selected: string[]): string[] {
  if (selected.includes("ALL")) return WEEKDAYS;
  return selected;
}

export default function HabitForm({
  initialTrigger = "",
  initialAction = "",
  initialDays = ["ALL"],
  initialColor = COLORS[0].value,
  submitLabel,
  submitting,
  submitIcon,
  onSubmit,
}: HabitFormProps) {
  const [trigger, setTrigger] = useState(initialTrigger);
  const [action, setAction] = useState(initialAction);
  const [selectedDays, setSelectedDays] = useState<string[]>(initialDays);
  const [color, setColor] = useState(initialColor);
  const [errors, setErrors] = useState<{ trigger?: string; action?: string; days?: string }>({});

  function toggleDay(value: string) {
    if (value === "ALL") {
      setSelectedDays(selectedDays.includes("ALL") ? [] : ["ALL"]);
      return;
    }
    let next = selectedDays.filter((d) => d !== "ALL");
    if (next.includes(value)) {
      next = next.filter((d) => d !== value);
    } else {
      next = [...next, value];
      if (next.length === WEEKDAYS.length) next = ["ALL"];
    }
    setSelectedDays(next);
  }

  function isDayActive(value: string) {
    if (value === "ALL") return selectedDays.includes("ALL");
    return selectedDays.includes("ALL") || selectedDays.includes(value);
  }

  function validate() {
    const e: typeof errors = {};
    if (!trigger.trim()) e.trigger = "Trigger is required";
    if (!action.trim()) e.action = "Action is required";
    if (toEffectiveDays(selectedDays).length === 0) e.days = "Select at least one day";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit({ trigger: trigger.trim(), action: action.trim(), days: toEffectiveDays(selectedDays), color });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {/* Trigger field */}
      <section>
        <label className="block text-sm font-semibold mb-2">After I,</label>
        <input
          type="text"
          value={trigger}
          onChange={(e) => { setTrigger(e.target.value); setErrors((p) => ({ ...p, trigger: undefined })); }}
          placeholder="e.g. brush my teeth"
          className={[
            "w-full rounded-xl border px-4 py-3 text-sm bg-slate-dark text-text-primary placeholder:text-text-dim",
            "focus:outline-none focus:ring-2 focus:ring-accent transition-colors",
            errors.trigger ? "border-danger" : "border-slate-border",
          ].join(" ")}
        />
        {errors.trigger && <p className="mt-1 text-xs text-danger">{errors.trigger}</p>}
        <div className="flex flex-wrap gap-2 mt-3">
          {TRIGGER_SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setTrigger(s); setErrors((p) => ({ ...p, trigger: undefined })); }}
              className={[
                "rounded-full border px-3 py-1 text-xs transition-colors",
                trigger === s
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-slate-border text-text-muted hover:border-accent hover:text-text-primary",
              ].join(" ")}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Action field */}
      <section>
        <label className="block text-sm font-semibold mb-2">I will,</label>
        <input
          type="text"
          value={action}
          onChange={(e) => { setAction(e.target.value); setErrors((p) => ({ ...p, action: undefined })); }}
          placeholder="e.g. go for a walk"
          className={[
            "w-full rounded-xl border px-4 py-3 text-sm bg-slate-dark text-text-primary placeholder:text-text-dim",
            "focus:outline-none focus:ring-2 focus:ring-accent transition-colors",
            errors.action ? "border-danger" : "border-slate-border",
          ].join(" ")}
        />
        {errors.action && <p className="mt-1 text-xs text-danger">{errors.action}</p>}
        <div className="flex flex-wrap gap-2 mt-3">
          {ACTION_SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setAction(s); setErrors((p) => ({ ...p, action: undefined })); }}
              className={[
                "rounded-full border px-3 py-1 text-xs transition-colors",
                action === s
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-slate-border text-text-muted hover:border-accent hover:text-text-primary",
              ].join(" ")}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {/* Day selector */}
      <section>
        <label className="block text-sm font-semibold mb-3">Click on days to remind</label>
        <div className="flex flex-wrap gap-2">
          {DAYS.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => { toggleDay(d.value); setErrors((p) => ({ ...p, days: undefined })); }}
              className={[
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                isDayActive(d.value)
                  ? "border-accent bg-accent text-midnight"
                  : "border-slate-border text-text-muted hover:border-accent hover:text-text-primary",
              ].join(" ")}
            >
              {d.label}
            </button>
          ))}
        </div>
        {errors.days && <p className="mt-1 text-xs text-danger">{errors.days}</p>}
      </section>

      {/* Color picker */}
      <section>
        <label className="block text-sm font-semibold mb-3">Select label color</label>
        <div className="flex gap-3">
          {COLORS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setColor(c.value)}
              aria-label={c.label}
              className={[
                "w-9 h-9 rounded-full transition-transform",
                color === c.value ? "ring-2 ring-offset-2 ring-offset-midnight ring-accent scale-110" : "hover:scale-105",
              ].join(" ")}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>
      </section>

      {/* Submit */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-2xl bg-accent hover:bg-accent-light text-midnight font-semibold py-4 text-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
      >
        {submitting ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
            </svg>
            Saving…
          </>
        ) : (
          <>
            {submitIcon}
            {submitLabel}
          </>
        )}
      </button>
    </form>
  );
}
