"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn, signUp } from "@/lib/auth-client";
import Link from "next/link";

type Tab = "signin" | "signup";

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  form?: string;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function SignInPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);

  function switchTab(t: Tab) {
    setTab(t);
    setErrors({});
    setName("");
    setEmail("");
    setPassword("");
  }

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (tab === "signup" && !name.trim()) {
      e.name = "Name is required";
    }
    if (!email.trim()) {
      e.email = "Email is required";
    } else if (!isValidEmail(email)) {
      e.email = "Enter a valid email address";
    }
    if (!password) {
      e.password = "Password is required";
    } else if (password.length < 8) {
      e.password = "Password must be at least 8 characters";
    }
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setLoading(true);

    try {
      if (tab === "signup") {
        const { error } = await signUp.email({ name: name.trim(), email, password });
        if (error) {
          const msg = (error.message || "").toLowerCase();
          if (msg.includes("exist") || msg.includes("taken") || msg.includes("already")) {
            setErrors({ email: "An account with this email already exists" });
          } else {
            setErrors({ form: error.message || "Sign-up failed. Please try again." });
          }
          return;
        }
      } else {
        const { error } = await signIn.email({ email, password });
        if (error) {
          const msg = (error.message || "").toLowerCase();
          if (
            msg.includes("invalid") ||
            msg.includes("credentials") ||
            msg.includes("password") ||
            msg.includes("not found") ||
            msg.includes("incorrect")
          ) {
            setErrors({ form: "Incorrect email or password" });
          } else {
            setErrors({ form: error.message || "Sign-in failed. Please try again." });
          }
          return;
        }
      }
      router.push("/today");
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-12 bg-midnight">
      {/* Branding */}
      <div className="mb-8 text-center">
        <Link href="/" className="inline-block mb-3">
          <span className="text-accent font-bold text-2xl tracking-tight">◈ Habit Tracker</span>
        </Link>
        <p className="text-text-dim text-sm">Build habits that stick</p>
      </div>

      {/* Card */}
      <div className="w-full max-w-sm bg-slate-dark border border-slate-border rounded-2xl overflow-hidden shadow-lg">
        {/* Tab toggle */}
        <div className="flex">
          <button
            type="button"
            onClick={() => switchTab("signin")}
            className={`flex-1 py-4 text-sm font-semibold transition-colors cursor-pointer border-b-2 ${
              tab === "signin"
                ? "text-text-primary border-accent"
                : "text-text-dim border-slate-border hover:text-text-muted"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchTab("signup")}
            className={`flex-1 py-4 text-sm font-semibold transition-colors cursor-pointer border-b-2 ${
              tab === "signup"
                ? "text-text-primary border-accent"
                : "text-text-dim border-slate-border hover:text-text-muted"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {errors.form && (
            <div className="p-3 rounded-xl bg-danger/10 border border-danger/20 text-danger text-sm">
              {errors.form}
            </div>
          )}

          {tab === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wide">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full px-4 py-3 rounded-xl bg-midnight border text-text-primary placeholder:text-text-dim text-sm outline-none transition-colors ${
                  errors.name
                    ? "border-danger focus:border-danger"
                    : "border-slate-border focus:border-accent"
                }`}
                placeholder="Your name"
                autoComplete="name"
              />
              {errors.name && (
                <p className="mt-1.5 text-xs text-danger">{errors.name}</p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wide">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl bg-midnight border text-text-primary placeholder:text-text-dim text-sm outline-none transition-colors ${
                errors.email
                  ? "border-danger focus:border-danger"
                  : "border-slate-border focus:border-accent"
              }`}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-danger">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-muted mb-1.5 uppercase tracking-wide">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-4 py-3 rounded-xl bg-midnight border text-text-primary placeholder:text-text-dim text-sm outline-none transition-colors ${
                errors.password
                  ? "border-danger focus:border-danger"
                  : "border-slate-border focus:border-accent"
              }`}
              placeholder={tab === "signup" ? "Min 8 characters" : "Your password"}
              autoComplete={tab === "signup" ? "new-password" : "current-password"}
            />
            {errors.password && (
              <p className="mt-1.5 text-xs text-danger">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? tab === "signup"
                ? "Creating account…"
                : "Signing in…"
              : tab === "signup"
              ? "Create account"
              : "Sign in"}
          </button>
        </form>

        <div className="px-6 pb-6 text-center">
          <p className="text-xs text-text-dim">
            {tab === "signin" ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => switchTab(tab === "signin" ? "signup" : "signin")}
              className="text-accent hover:underline cursor-pointer font-medium"
            >
              {tab === "signin" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>

      <p className="mt-8 text-xs text-text-dim">
        <Link href="/" className="hover:text-text-muted transition-colors">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}
