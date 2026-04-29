import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { habitId } = body as { habitId?: unknown };
  if (typeof habitId !== "string" || habitId.trim() === "") {
    return NextResponse.json({ error: "habitId is required" }, { status: 422 });
  }

  // Verify the habit belongs to this user
  const habit = await prisma.habit.findUnique({ where: { id: habitId } });
  if (!habit || habit.userId !== session.user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const todayDate = new Date();
  todayDate.setUTCHours(0, 0, 0, 0);

  const completion = await prisma.habitCompletion.upsert({
    where: { habitId_completedOn: { habitId, completedOn: todayDate } },
    create: { habitId, userId: session.user.id, completedOn: todayDate },
    update: {},
  });

  return NextResponse.json(completion, { status: 201 });
}
