import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim();

  const events = await prisma.event.findMany({
    where: {
      isArchived: false,
      ...(category && category !== "all"
        ? { category: { slug: category } }
        : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { shortDescription: { contains: q, mode: "insensitive" } },
              { venue: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      schedules: { orderBy: { startTime: "asc" } },
      _count: {
        select: {
          registrations: { where: { status: "CONFIRMED" } },
        },
      },
    },
    orderBy: [{ isFeatured: "desc" }, { title: "asc" }],
  });

  return NextResponse.json({ events });
}
