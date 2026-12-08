import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ bookmarks: [] });

  const bookmarks = await prisma.eventBookmark.findMany({
    where: { userId: user.id },
    select: { eventId: true },
  });
  return NextResponse.json({ bookmarks: bookmarks.map((b) => b.eventId) });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Sign in to bookmark events into your personal itinerary." },
      { status: 401 }
    );
  }

  const body = await req.json();
  const eventId = typeof body?.eventId === "string" ? body.eventId : "";
  if (!eventId) {
    return NextResponse.json({ error: "eventId required." }, { status: 400 });
  }

  const existing = await prisma.eventBookmark.findUnique({
    where: { userId_eventId: { userId: user.id, eventId } },
  });

  if (existing) {
    await prisma.eventBookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ bookmarked: false });
  }

  await prisma.eventBookmark.create({
    data: { userId: user.id, eventId },
  });
  return NextResponse.json({ bookmarked: true });
}
