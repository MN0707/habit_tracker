import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DAY_CODES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = DAY_CODES[new Date().getDay()];

  // Today's date at midnight UTC for completedOn comparison
  const todayDate = new Date();
  todayDate.setUTCHours(0, 0, 0, 0);

  const habits = await prisma.habit.findMany({
    where: {
      userId: session.user.id,
      days: { hasSome: [today, "ALL"] },
    },
    include: {
      completions: {
        where: { completedOn: todayDate },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const result = habits.map((h) => ({
    id: h.id,
    trigger: h.trigger,
    action: h.action,
    color: h.color,
    completed: h.completions.length > 0,
    completionId: h.completions[0]?.id ?? null,
  }));

  return NextResponse.json(result);
}
