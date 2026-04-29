import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const DAY_CODES = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const habits = await prisma.habit.findMany({
    where: { userId },
    select: { days: true },
  });

  // Build last 7 days oldest→newest (UTC midnight)
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  const last7: Date[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(d.getUTCDate() - i);
    last7.push(d);
  }

  const windowStart = last7[0];
  const windowEnd = new Date(now);
  windowEnd.setUTCDate(windowEnd.getUTCDate() + 1);

  const recentCompletions = await prisma.habitCompletion.findMany({
    where: {
      userId,
      completedOn: { gte: windowStart, lt: windowEnd },
    },
    select: { completedOn: true },
  });

  // Build daily data
  const dailyData = last7.map((date) => {
    const dayCode = DAY_CODES[date.getUTCDay()];
    const dayLabel = DAY_LABELS[date.getUTCDay()];
    const dateStr = date.toISOString().slice(0, 10);
    const total = habits.filter((h) => h.days.includes(dayCode)).length;
    const completed = recentCompletions.filter((c) => {
      const d = new Date(c.completedOn);
      return d.toISOString().slice(0, 10) === dateStr;
    }).length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : null;
    return { date: dateStr, dayLabel, completed, total, rate };
  });

  const totalScheduled = dailyData.reduce((s, d) => s + d.total, 0);
  const totalCompleted = dailyData.reduce((s, d) => s + d.completed, 0);
  const weeklyRate =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  // Streak: walk backwards from today using all-time completions
  const allCompletions = await prisma.habitCompletion.findMany({
    where: { userId },
    select: { completedOn: true },
    distinct: ["completedOn"],
    orderBy: { completedOn: "desc" },
  });

  const completedDateSet = new Set(
    allCompletions.map((c) => new Date(c.completedOn).toISOString().slice(0, 10))
  );

  let streak = 0;
  const cursor = new Date(now);
  // If today has no completions start counting from yesterday
  if (!completedDateSet.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  while (completedDateSet.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return NextResponse.json({ streak, weeklyRate, dailyData });
}
