import React from "react";
import Link from "next/link";
import { Compass, Award, Calendar, ArrowRight } from "lucide-react";
import { getFestivalConfig } from "@/lib/config";

export const metadata = {
  title: "About Us — The Legend",
  description:
    "Discover the 21-year legacy of Synapse, the annual techno-cultural festival of Dhirubhai Ambani University (DA-IICT), Gandhinagar.",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const cfg = await getFestivalConfig();

  const timeline = [
    {
      era: "2006 — First Voyage",
      title: "Founding of Synapse at DA-IICT",
      summary:
        "Students of Dhirubhai Ambani University (DA-IICT) launched Synapse as an interdisciplinary celebration blending technology, design, and performing arts.",
    },
    {
      era: "2010s — Rising Tide",
      title: "Expansion to Gujarat’s Premier Techno-Cultural Festival",
      summary:
        "Expanded to multi-day national competitions, flagship hackathons, and Open Air Theatre concert nights drawing contingents across western India.",
    },
    {
      era: "Recent Editions — 50,000+ Footfall & 1M+ Reach",
      title: "21 Years of Continuous Student Leadership",
      summary:
        "Prior editions recorded 50,000+ cumulative festival footfall, 30+ competitions, and 1M+ social media reach across four-day celebrations.",
    },
    {
      era: "4–7 March 2027 (Proposed)",
      title: "Synapse ’27 — Pirates of the Caribbean",
      summary:
        "Setting sail on an original maritime adventure across five Treasure Islands, Captain’s Nights, and a unified digital participant portal.",
    },
  ];

  return (
    <div className="pt-24">
      <section className="parchment-surface border-b-4 border-[#8B6239] py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="font-heading text-xs font-bold uppercase tracking-[0.28em] text-[#742B2B]">
              About Us — The Legend
            </span>
            <h1 className="font-display mt-2 text-4xl font-bold tracking-[0.08em] text-[#21160f] sm:text-5xl">
              {cfg.festivalName}
            </h1>
            <p className="font-decorative mt-2 text-xl text-[#3a281d]">
              {cfg.universityName} • {cfg.locationLabel}
            </p>
            <p className="mx-auto mt-5 max-w-3xl text-base leading-relaxed text-[#3a281d]">
              Synapse is the annual four-day techno-cultural festival of Dhirubhai Ambani
              University (DA-IICT), Gandhinagar. Over {cfg.legacyYears} years, generations of
              student navigators have crafted a sanctuary where code, music, theatre,
              fine arts, and literary debate converge.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { k: `${cfg.legacyYears} Years`, v: "Festival Legacy" },
              { k: cfg.historicalFootfall, v: "Reported Historical Footfall" },
              { k: cfg.eventsCountLabel, v: "Events & Competitions" },
              { k: cfg.historicalReach, v: "Reported Social Reach" },
            ].map((item) => (
              <div
                key={item.v}
                className="rounded-xl border border-[#8B6239]/50 bg-[#F3E9D2]/75 p-4 text-center"
              >
                <p className="font-display text-2xl font-bold text-[#742B2B]">{item.k}</p>
                <p className="font-heading mt-1 text-xs font-bold uppercase tracking-wider text-[#21160f]">
                  {item.v}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-[#574131]">
            Historical footfall and social reach figures reflect prior edition reporting
            and do not imply guaranteed attendance for Synapse ’27.
          </p>
        </div>
      </section>

      <section className="bg-[#080F16] py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex items-center gap-3">
            <Compass className="h-6 w-6 text-[#C6A15B]" />
            <h2 className="font-display text-2xl tracking-wider text-[#F3E9D2] sm:text-3xl">
              Chronicle of Previous Editions
            </h2>
          </div>

          <div className="relative space-y-6 border-l-2 border-[#8B6239]/60 pl-6">
            {timeline.map((item) => (
              <div
                key={item.era}
                className="relative rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-6 shadow-lg"
              >
                <span className="absolute -left-[33px] top-6 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#C6A15B] bg-[#742B2B]" />
                <span className="font-heading text-xs font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
                  {item.era}
                </span>
                <h3 className="font-heading mt-1 text-xl font-bold text-[#F3E9D2]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A89B85]">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#C6A15B]/50 bg-[#10232D] p-6">
            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 text-[#C6A15B]" />
              <div>
                <p className="font-heading text-sm font-bold text-[#F3E9D2]">
                  Ready to explore the 5 Treasure Islands?
                </p>
                <p className="text-xs text-[#A89B85]">
                  Proposed dates: {cfg.proposedDatesLabel} ({cfg.durationLabel})
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link
                href="/events"
                className="btn-galleon inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                Explore Events
                <ArrowRight className="h-3.5 w-3.5 text-[#C6A15B]" />
              </Link>
              <Link
                href="/schedule"
                className="btn-crimson inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                <Calendar className="h-3.5 w-3.5" />
                Voyage Map
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
