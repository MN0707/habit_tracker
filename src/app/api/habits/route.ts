import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const habits = await prisma.habit.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, trigger: true, action: true, days: true, color: true, createdAt: true },
  });

  return NextResponse.json(habits);
}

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

  const { trigger, action, days, color } = body as {
    trigger?: unknown;
    action?: unknown;
    days?: unknown;
    color?: unknown;
  };

  if (typeof trigger !== "string" || trigger.trim() === "") {
    return NextResponse.json({ error: "trigger is required" }, { status: 422 });
  }
  if (typeof action !== "string" || action.trim() === "") {
    return NextResponse.json({ error: "action is required" }, { status: 422 });
  }
  if (!Array.isArray(days) || days.length === 0) {
    return NextResponse.json({ error: "at least one day is required" }, { status: 422 });
  }

  const habit = await prisma.habit.create({
    data: {
      name: `I will ${action.trim()} after I ${trigger.trim()}`,
      trigger: trigger.trim(),
      action: action.trim(),
      days: days as string[],
      color: typeof color === "string" && color.trim() !== "" ? color.trim() : "#f9b4b4",
      userId: session.user.id,
    },
  });

  return NextResponse.json(habit, { status: 201 });
}
