"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";

export default function Navbar() {
  const { data: session, isPending } = useSession();

  return (
    <nav className="border-b border-slate-border bg-slate-dark/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-accent font-bold text-lg tracking-tight">
            ◈ Habit Tracker
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-sm text-text-muted hover:text-text-primary transition-colors"
          >
            Home
          </Link>

          {isPending ? (
            <span className="text-sm text-text-dim">...</span>
          ) : session ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm text-text-muted hover:text-text-primary transition-colors"
              >
                My Habits
              </Link>
              <span className="text-xs text-text-dim hidden sm:inline">
                {session.user.email}
              </span>
              <button
                onClick={async () => { await signOut(); window.location.href = "/"; }}
                className="text-sm px-3 py-1.5 rounded-md bg-slate-border/50 text-text-muted hover:text-text-primary hover:bg-slate-border transition-all cursor-pointer"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/signin"
              className="text-sm px-4 py-1.5 rounded-md bg-accent text-white font-medium hover:bg-accent-light transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
