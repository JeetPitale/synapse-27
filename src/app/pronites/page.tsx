import React from "react";
import Link from "next/link";
import { Calendar, MapPin, Sparkles, Ticket } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getFestivalConfig } from "@/lib/config";

export const metadata = {
  title: "Pronites — The Captain’s Nights",
  description:
    "Four twilight nights of headline live performances at Synapse ’27, DA-IICT Gandhinagar.",
};

export const dynamic = "force-dynamic";

export default async function PronitesPage() {
  const [artists, cfg] = await Promise.all([
    prisma.artist.findMany({ orderBy: { nightNumber: "asc" } }),
    getFestivalConfig(),
  ]);

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Pronites — The Captain’s Nights
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Four Nights Under Storm-Lit Skies
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A89B85]">
            {cfg.pronitesNotice} We never publish unconfirmed artist names — watch this
            harbour for official Organising Committee announcements.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {artists.map((night) => (
            <article
              key={night.id}
              className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-[#C6A15B]/55 bg-gradient-to-b from-[#10232D] to-[#080F16] p-8 shadow-2xl"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,rgba(198,161,91,0.2),transparent_55%)]"
              />
              {night.isRevealed && night.imageUrl && (
                <img
                  src={night.imageUrl}
                  alt={night.stageName}
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
              )}

              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded border border-[#C6A15B]/60 bg-[#30241C] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
                  Night 0{night.nightNumber}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#D8C6A3]">
                  <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                  {night.nightDateLabel}
                </span>
              </div>

              <div className="relative z-10 my-8">
                {night.isRevealed ? (
                  <>
                    <h2 className="font-display text-3xl text-[#F3E9D2]">
                      {night.stageName}
                    </h2>
                    {night.genre && (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#C6A15B]">
                        {night.genre}
                      </p>
                    )}
                    {night.bio && (
                      <p className="mt-3 text-sm leading-relaxed text-[#D8C6A3]">
                        {night.bio}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <div className="mb-3 inline-flex items-center gap-2 text-[#C6A15B]">
                      <Sparkles className="h-5 w-5" />
                      <span className="text-xs uppercase tracking-[0.22em]">
                        Official Lineup Pending
                      </span>
                    </div>
                    <h2 className="font-display text-2xl text-[#F3E9D2] sm:text-3xl">
                      An Unforgettable Night Awaits
                    </h2>
                    <p className="font-decorative mt-2 text-lg text-[#C6A15B]">
                      Artist Reveal Coming Soon
                    </p>
                  </>
                )}
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#8B6239]/40 pt-4 text-xs text-[#A89B85]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                  {night.venue} • {night.performanceTime || "Evening IST"}
                </span>

                {(night.passCtaEnabled || cfg.passesPubliclyEnabled) && (
                  <Link
                    href="/passes"
                    className="btn-crimson inline-flex items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider"
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    Boarding Passes
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
