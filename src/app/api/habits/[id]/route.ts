import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type RouteContext = { params: Promise<{ id: string }> };

async function getOwnedHabit(req: NextRequest, id: string) {
  const session = await auth.api.getSession({ headers: req.headers });
  if (!session) return { error: "Unauthorized", status: 401 as const };

  const habit = await prisma.habit.findUnique({ where: { id } });
  if (!habit || habit.userId !== session.user.id) {
    return { error: "Not found", status: 404 as const };
  }
  return { habit, session };
}

export async function GET(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  const result = await getOwnedHabit(req, id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.habit);
}

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  const result = await getOwnedHabit(req, id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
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

  const updated = await prisma.habit.update({
    where: { id },
    data: {
      name: `I will ${action.trim()} after I ${trigger.trim()}`,
      trigger: trigger.trim(),
      action: action.trim(),
      days: days as string[],
      color: typeof color === "string" && color.trim() !== "" ? color.trim() : result.habit.color,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  const { id } = await ctx.params;
  const result = await getOwnedHabit(req, id);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await prisma.habit.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
