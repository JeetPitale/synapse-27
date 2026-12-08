import React from "react";
import { prisma } from "@/lib/prisma";
import { getFestivalConfig } from "@/lib/config";
import { BoardingPassesClient } from "@/components/passes/BoardingPassesClient";

export const metadata = {
  title: "Festival Passes — Boarding Passes",
  description:
    "View and book Synapse ’27 Boarding Passes once released by the Organising Committee.",
};

export const dynamic = "force-dynamic";

export default async function PassesPage() {
  const [passes, cfg] = await Promise.all([
    prisma.passCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    getFestivalConfig(),
  ]);

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Festival Passes — Boarding Passes
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Official Boarding Certificates
          </h1>
          <p className="mt-3 text-sm text-[#A89B85]">
            Every approved pass issues a unique, cryptographically signed QR ticket in
            your My Voyage portal. Card details are never stored on our servers.
          </p>
        </div>

        <BoardingPassesClient
          passes={passes}
          passesPubliclyEnabled={cfg.passesPubliclyEnabled}
        />
      </div>
    </div>
  );
}
