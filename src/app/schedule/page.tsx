import React from "react";
import { prisma } from "@/lib/prisma";
import { VoyageScheduleClient } from "@/components/schedule/VoyageScheduleClient";

export const metadata = {
  title: "Schedule — The Voyage Map",
  description:
    "Four-day Indian Standard Time (IST) festival schedule for Synapse ’27 at DA-IICT Gandhinagar.",
};

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const [schedules, categories] = await Promise.all([
    prisma.eventSchedule.findMany({
      where: { event: { isArchived: false } },
      include: {
        event: {
          select: {
            id: true,
            slug: true,
            title: true,
            isDemoData: true,
            category: { select: { slug: true, name: true, islandName: true } },
          },
        },
      },
      orderBy: [{ dayNumber: "asc" }, { startTime: "asc" }],
    }),
    prisma.eventCategory.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const serialized = schedules.map((s) => ({
    ...s,
    startTime: s.startTime.toISOString(),
    endTime: s.endTime.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Schedule — The Voyage Map
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Four-Day Expedition Timeline
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[#A89B85]">
            Filter by island or campus venue and bookmark events to assemble your
            personalised itinerary in My Voyage. Proposed festival window: 4–7 March 2027
            (IST).
          </p>
        </div>

        <VoyageScheduleClient schedules={serialized} categories={categories} />
      </div>
    </div>
  );
}
