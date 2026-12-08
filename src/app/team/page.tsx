import React from "react";
import { prisma } from "@/lib/prisma";
import { TeamGridClient } from "@/components/team/TeamGridClient";

export const metadata = {
  title: "Team — Meet the Crew",
  description:
    "Organising committees steering Synapse ’27 at Dhirubhai Ambani University (DA-IICT).",
};

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const [committees, members] = await Promise.all([
    prisma.committee.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.teamProfile.findMany({
      include: { committee: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Team — Meet the Crew
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Officers of the Voyage
          </h1>
          <p className="mt-3 text-sm text-[#A89B85]">
            Meet the organising committees behind Synapse ’27. Personal contact details
            are published strictly with member consent.
          </p>
        </div>

        <TeamGridClient committees={committees} members={members} />
      </div>
    </div>
  );
}
