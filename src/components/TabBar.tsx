"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  {
    href: "/today",
    label: "Today",
    icon: (active: boolean) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "var(--color-accent)" : "var(--color-text-dim)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
        <line x1="8" y1="14" x2="8" y2="14" strokeWidth="2.5" />
        <line x1="12" y1="14" x2="12" y2="14" strokeWidth="2.5" />
        <line x1="8" y1="18" x2="8" y2="18" strokeWidth="2.5" />
        <line x1="12" y1="18" x2="12" y2="18" strokeWidth="2.5" />
      </svg>
    ),
  },
  {
    href: "/create",
    label: "Create",
    icon: (active: boolean) => (
      <svg
        width="26"
        height="26"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "var(--color-accent)" : "var(--color-text-dim)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <line x1="12" y1="8" x2="12" y2="16" />
        <line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  {
    href: "/habits",
    label: "All Habits",
    icon: (active: boolean) => (
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke={active ? "var(--color-accent)" : "var(--color-text-dim)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <circle cx="3.5" cy="6" r="1" fill={active ? "var(--color-accent)" : "var(--color-text-dim)"} stroke="none" />
        <circle cx="3.5" cy="12" r="1" fill={active ? "var(--color-accent)" : "var(--color-text-dim)"} stroke="none" />
        <circle cx="3.5" cy="18" r="1" fill={active ? "var(--color-accent)" : "var(--color-text-dim)"} stroke="none" />
      </svg>
    ),
  },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-slate-dark border-t border-slate-border z-50"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="max-w-lg mx-auto flex items-stretch">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href || pathname.startsWith(tab.href + "/");
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-3 transition-colors ${
                isActive ? "text-accent" : "text-text-dim hover:text-text-muted"
              }`}
            >
              {tab.icon(isActive)}
              <span
                className="text-xs font-semibold tracking-wide"
                style={{ color: isActive ? "var(--color-accent)" : "var(--color-text-dim)" }}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
