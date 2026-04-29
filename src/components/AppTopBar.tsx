"use client";

import Link from "next/link";
import { useSession, signOut } from "@/lib/auth-client";

export default function AppTopBar() {
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-40 bg-midnight/95 backdrop-blur-sm border-b border-slate-border">
      <div className="max-w-lg mx-auto flex items-center justify-between px-5 h-14">
        <Link href="/today">
          <span className="text-accent font-bold tracking-tight">◈ Habit Tracker</span>
        </Link>

        <div className="flex items-center gap-3">
          {session && (
            <span className="text-xs text-text-dim hidden sm:inline truncate max-w-[140px]">
              {session.user.email}
            </span>
          )}
          <button
            onClick={async () => {
              await signOut();
              window.location.href = "/";
            }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-dark border border-slate-border text-text-muted hover:text-text-primary transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
