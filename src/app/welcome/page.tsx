"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function WelcomePage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isPending && !session) {
      router.push("/signin");
    }
  }, [session, isPending, router]);

  async function handleGetStarted() {
    if (submitting) return;
    setSubmitting(true);
    try {
      await fetch("/api/user/onboarding", { method: "PATCH" });
    } finally {
      router.push("/today");
    }
  }

  if (isPending || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center text-text-dim text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-between bg-white px-8 py-12 max-w-sm mx-auto">
      {/* Illustration */}
      <div className="flex-1 flex items-center justify-center w-full">
        <OnboardingIllustration />
      </div>

      {/* Text */}
      <div className="w-full text-center mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Practice &amp; track</h1>
        <p className="text-gray-500 text-sm leading-relaxed">
          Track your progress<br />and keep going!
        </p>
      </div>

      {/* CTA */}
      <button
        onClick={handleGetStarted}
        disabled={submitting}
        className="w-full rounded-2xl bg-blue-500 hover:bg-blue-600 active:opacity-80 text-white font-bold text-base py-4 transition-colors disabled:opacity-60"
      >
        Get started!
      </button>
    </div>
  );
}

function OnboardingIllustration() {
  return (
    <svg
      viewBox="0 0 280 320"
      className="w-full max-w-[260px]"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* ── Decorative background shapes ── */}

      {/* Top-left triangle */}
      <polygon points="28,48 48,48 38,28" fill="#5bc8dc" opacity="0.85" />

      {/* Top-right small triangle */}
      <polygon points="240,30 254,30 247,18" fill="#5bc8dc" opacity="0.6" />

      {/* Bottom-right diamond */}
      <rect x="228" y="228" width="18" height="18" rx="2" fill="#f9c74f" transform="rotate(45 237 237)" />

      {/* Bottom-left small circle */}
      <circle cx="38" cy="252" r="8" fill="#f9b4b4" opacity="0.9" />

      {/* Top-right dot cluster */}
      <circle cx="248" cy="68" r="5" fill="#f9b4b4" opacity="0.8" />
      <circle cx="262" cy="82" r="3" fill="#f9b4b4" opacity="0.5" />

      {/* Top-left small dot */}
      <circle cx="72" cy="32" r="4" fill="#f9c74f" opacity="0.7" />

      {/* Left mid dot */}
      <circle cx="18" cy="160" r="6" fill="#b4c8f9" opacity="0.7" />

      {/* Right mid dot */}
      <circle cx="262" cy="150" r="4" fill="#b4f0dc" opacity="0.7" />

      {/* ── Hand ── */}
      {/* Palm */}
      <ellipse cx="140" cy="268" rx="52" ry="36" fill="#f4a07a" />
      {/* Fingers */}
      <rect x="96"  y="230" width="18" height="44" rx="9" fill="#f4a07a" />
      <rect x="118" y="222" width="18" height="50" rx="9" fill="#f5b08a" />
      <rect x="140" y="220" width="18" height="50" rx="9" fill="#f5b08a" />
      <rect x="162" y="224" width="18" height="46" rx="9" fill="#f5b08a" />
      <rect x="183" y="234" width="16" height="38" rx="8" fill="#f4a07a" />
      {/* Thumb */}
      <ellipse cx="88" cy="254" rx="12" ry="18" fill="#f4a07a" transform="rotate(-20 88 254)" />

      {/* ── Phone body ── */}
      <rect x="98" y="80" width="88" height="156" rx="14" fill="#1e293b" />
      {/* Screen */}
      <rect x="104" y="88" width="76" height="140" rx="10" fill="#f8fafc" />
      {/* Notch */}
      <rect x="128" y="88" width="28" height="8" rx="4" fill="#1e293b" />
      {/* Home bar */}
      <rect x="126" y="220" width="32" height="4" rx="2" fill="#94a3b8" />

      {/* ── Bar chart on screen ── */}
      {/* Chart background tint */}
      <rect x="108" y="100" width="68" height="110" rx="6" fill="#f1f5f9" />

      {/* Bars */}
      {/* Bar 1 — short, rose */}
      <rect x="116" y="168" width="10" height="32" rx="4" fill="#f9b4b4" />
      {/* Bar 2 — medium, blue */}
      <rect x="130" y="152" width="10" height="48" rx="4" fill="#b4c8f9" />
      {/* Bar 3 — tall, green accent */}
      <rect x="144" y="136" width="10" height="64" rx="4" fill="#6dbf8a" />
      {/* Bar 4 — medium-short, peach */}
      <rect x="158" y="158" width="10" height="42" rx="4" fill="#f9ddb4" />

      {/* Donut / ring chart top of screen */}
      <circle cx="142" cy="122" r="16" stroke="#e2e8f0" strokeWidth="8" />
      <circle
        cx="142"
        cy="122"
        r="16"
        stroke="#6dbf8a"
        strokeWidth="8"
        strokeDasharray="62 38"
        strokeDashoffset="16"
        strokeLinecap="round"
      />
      <circle
        cx="142"
        cy="122"
        r="16"
        stroke="#b4c8f9"
        strokeWidth="8"
        strokeDasharray="25 75"
        strokeDashoffset="-46"
        strokeLinecap="round"
      />
    </svg>
  );
}
