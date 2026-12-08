import React from "react";
import { prisma } from "@/lib/prisma";
import { TreasureMapExplorer } from "@/components/events/TreasureMapExplorer";

export const metadata = {
  title: "Events — The Treasure Islands",
  description:
    "Explore competitions across Cultural, Technology, Creative, Literary, and Entertainment Islands at Synapse ’27.",
};

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const [categories, events] = await Promise.all([
    prisma.eventCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.event.findMany({
      where: { isArchived: false },
      include: {
        category: true,
        schedules: { orderBy: { startTime: "asc" } },
        _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
      },
      orderBy: [{ isFeatured: "desc" }, { title: "asc" }],
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Events — The Treasure Islands
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Navigate the Archipelago
          </h1>
          <p className="mt-3 max-w-3xl text-sm text-[#A89B85]">
            Choose an island on the maritime chart or filter the complete competition
            grid by track (Dance, Music, Theater, Fashion, Photo &amp; Art, Gaming, Fun,
            Technical, Informal, and Formal Events). Schedule timings and venues remain
            tentative until official Synapse ’27 committee lock.
          </p>
        </div>

        <TreasureMapExplorer categories={categories} events={events} />
      </div>
    </div>
  );
}
