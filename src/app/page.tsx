import Navbar from "@/components/Navbar";
import Link from "next/link";

const features = [
  {
    icon: "◈",
    title: "Track daily habits",
    description: "Log completions with a single tap and build streaks over time.",
  },
  {
    icon: "◉",
    title: "Stay consistent",
    description: "Visual progress keeps you motivated day after day.",
  },
  {
    icon: "◎",
    title: "Your data, private",
    description: "All habits are tied to your account — no one else sees them.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="max-w-lg mx-auto px-5 py-14">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="inline-block px-4 py-1 mb-6 text-xs font-semibold tracking-widest uppercase rounded-full border border-accent/30 text-accent bg-accent/10">
            Mobile-first habit tracker
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 leading-tight">
            Build habits<br />that stick
          </h1>
          <p className="text-text-muted text-base max-w-sm mx-auto mb-8">
            Small actions, compounded daily. Track what matters, skip what doesn&apos;t.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/signin"
              className="px-6 py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-light transition-colors"
            >
              Get started free
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl bg-slate-dark border border-slate-border text-text-muted font-semibold text-sm hover:text-text-primary transition-colors"
            >
              View dashboard →
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="flex flex-col gap-4 mb-12">
          {features.map((f) => (
            <div
              key={f.title}
              className="flex items-start gap-4 p-5 rounded-xl bg-slate-dark border border-slate-border"
            >
              <span className="text-2xl text-accent mt-0.5">{f.icon}</span>
              <div>
                <div className="font-semibold text-sm mb-1">{f.title}</div>
                <div className="text-xs text-text-muted leading-relaxed">{f.description}</div>
              </div>
            </div>
          ))}
        </div>

        <footer className="text-center text-xs text-text-dim">
          Habit Tracker · Next.js 16 · Prisma 7 · PostgreSQL 17
        </footer>
      </main>
    </>
  );
}
