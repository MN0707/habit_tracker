"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import AppTopBar from "@/components/AppTopBar";
import TabBar from "@/components/TabBar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const [onboardingChecked, setOnboardingChecked] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!isPending && !session) {
      router.push("/signin");
    }
  }, [session, isPending, router]);

  // Check onboarding status once session is confirmed
  useEffect(() => {
    if (!session) return;

    fetch("/api/user/onboarding")
      .then((r) => r.json())
      .then((data: { onboardedAt: string | null }) => {
        if (!data.onboardedAt) {
          router.replace("/welcome");
        } else {
          setOnboardingChecked(true);
        }
      })
      .catch(() => {
        // On error, allow through to avoid blocking the user
        setOnboardingChecked(true);
      });
  }, [session, router]);

  if (isPending || !session || !onboardingChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center text-text-dim text-sm">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-midnight">
      <AppTopBar />
      <main className="flex-1 pb-24">{children}</main>
      <TabBar />
    </div>
  );
}
