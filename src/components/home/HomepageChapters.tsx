"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Anchor,
  ArrowRight,
  Compass,
  Crown,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { PirateShipCanvas } from "@/components/hero/PirateShipCanvas";
import { OceanAmbienceToggle } from "@/components/hero/OceanAmbienceToggle";
import { CompassCountdown } from "@/components/hero/CompassCountdown";
import { AftermovieModalButton } from "@/components/home/AftermovieModal";
import {
  IslandCategory,
  EventSummary,
  TreasureMapExplorer,
} from "@/components/events/TreasureMapExplorer";

gsap.registerPlugin(ScrollTrigger);

interface ArtistNight {
  id: string;
  nightNumber: number;
  nightDateLabel: string;
  stageName: string;
  isRevealed: boolean;
  genre: string | null;
  bio: string | null;
  imageUrl: string | null;
  performanceTime: string | null;
  venue: string;
  passCtaEnabled: boolean;
}

interface SponsorItem {
  id: string;
  name: string;
  tier: string;
  customTier: string | null;
  logoUrl: string | null;
  websiteUrl: string | null;
  description: string | null;
  isApproved: boolean;
}

interface Props {
  config: {
    festivalName: string;
    themeTitle: string;
    tagline: string;
    universityName: string;
    locationLabel: string;
    proposedDatesLabel: string;
    startDateIso: string;
    durationLabel: string;
    legacyYears: number;
    historicalFootfall: string;
    eventsCountLabel: string;
    historicalReach: string;
    sponsorshipEmail: string;
    pronitesNotice: string;
  };
  categories: IslandCategory[];
  events: EventSummary[];
  artists: ArtistNight[];
  sponsors: SponsorItem[];
}

export function HomepageChapters({
  config,
  categories,
  events,
  artists,
  sponsors,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".voyage-reveal").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 84%",
              once: true,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const approvedSponsors = sponsors.filter((s) => s.isApproved);

  return (
    <div ref={rootRef}>
      {/* =====================================================================
          CHAPTER I — THE DEPARTURE (100vh 3D Pirate Ship Hero)
      ===================================================================== */}
      <section
        aria-label="Hero — The Black Pearl"
        className="relative flex min-h-screen items-center overflow-hidden pt-20 pb-14"
      >
        <PirateShipCanvas />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#C6A15B]/55 bg-[#080F16]/80 px-3.5 py-1.5 backdrop-blur-sm">
              <Anchor className="h-3.5 w-3.5 text-[#C6A15B]" />
              <span className="font-heading text-[11px] font-semibold uppercase tracking-[0.26em] text-[#C6A15B]">
                Dhirubhai Ambani University Presents
              </span>
            </div>

            <h1 className="font-display text-4xl font-black tracking-[0.1em] text-[#F3E9D2] drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl">
              SYNAPSE ’27
            </h1>
            <p className="font-heading mt-2 text-xl tracking-[0.18em] text-[#C6A15B] uppercase sm:text-2xl">
              {config.themeTitle}
            </p>
            <p className="font-decorative mt-4 text-lg italic text-[#F3E9D2]/90 sm:text-2xl">
              “{config.tagline}”
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#D8C6A3]">
              <span className="inline-flex items-center gap-2 font-medium">
                <Compass className="h-4 w-4 text-[#C6A15B]" />
                Proposed Dates: {config.proposedDatesLabel}
              </span>
              <span className="inline-flex items-center gap-2 font-medium">
                <MapPin className="h-4 w-4 text-[#C6A15B]" />
                {config.locationLabel}
              </span>
            </div>

            {/* Hero Primary CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <a
                href="#chapter-islands"
                className="btn-galleon inline-flex items-center gap-2 rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                Explore the Festival
                <ArrowRight className="h-4 w-4 text-[#C6A15B]" />
              </a>
              <Link
                href="/auth/register"
                className="btn-crimson inline-flex items-center gap-2 rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
              >
                <Users className="h-4 w-4" />
                Join the Crew
              </Link>
              <AftermovieModalButton />
            </div>

            {/* Countdown + Audio Ambience */}
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <CompassCountdown targetIso={config.startDateIso} />
              <OceanAmbienceToggle />
            </div>
          </div>
        </div>

        {/* Antique Compass Scroll Indicator */}
        <a
          href="#chapter-legend"
          aria-label="Scroll to Chapter II: The Legend"
          className="animate-bob absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1 text-[#C6A15B] sm:flex"
        >
          <span className="text-[10px] uppercase tracking-[0.28em] text-[#A89B85]">
            Chart the Legend
          </span>
          <Compass className="h-6 w-6" />
        </a>
      </section>

      {/* =====================================================================
          CHAPTER II — THE LEGEND (Ancient Parchment Section)
      ===================================================================== */}
      <section
        id="chapter-legend"
        className="parchment-surface relative border-y-4 border-[#8B6239] py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="voyage-reveal mx-auto max-w-3xl text-center">
            <span className="font-heading text-xs font-bold uppercase tracking-[0.3em] text-[#742B2B]">
              Chapter II — The Legend
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold tracking-[0.08em] text-[#21160f] sm:text-5xl">
              Two Decades Across Uncharted Seas
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#3a281d]">
              Born at Dhirubhai Ambani University (DA-IICT), Gandhinagar, Synapse has
              grown over {config.legacyYears} years into Gujarat’s signature
              techno-cultural voyage — uniting engineering brilliance, performing arts,
              literature, and unforgettable twilight nights.
            </p>
          </div>

          <div className="voyage-reveal mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {[
              {
                value: `${config.legacyYears} Years`,
                label: "Festival Legacy",
                note: "Annual DA-IICT tradition",
              },
              {
                value: config.historicalFootfall,
                label: "Reported Historical Footfall",
                note: "Across prior peak editions",
              },
              {
                value: config.eventsCountLabel,
                label: "Competitions & Showcases",
                note: "Spanning 5 themed islands",
              },
              {
                value: config.durationLabel,
                label: "Of Celebration",
                note: "4–7 March 2027 (Proposed)",
              },
              {
                value: config.historicalReach,
                label: "Reported Social Reach",
                note: "Prior campaign reach",
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[#8B6239]/55 bg-[#F3E9D2]/70 p-5 text-center shadow-sm backdrop-blur-xs"
              >
                <p className="font-display text-2xl font-bold text-[#742B2B] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="font-heading mt-1.5 text-xs font-bold uppercase tracking-wider text-[#21160f]">
                  {stat.label}
                </p>
                <p className="mt-1 text-[11px] text-[#574131]">{stat.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-[#8B6239]/45 bg-[#30241C]/95 px-6 py-5 text-[#F3E9D2] sm:flex-row">
            <p className="text-xs leading-relaxed text-[#D8C6A3] sm:text-sm">
              Note: Historical footfall and social reach reflect prior edition
              reports and are not a guaranteed projection for Synapse ’27.
            </p>
            <Link
              href="/about"
              className="btn-galleon shrink-0 rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
            >
              Read Full Chronicle
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER III — THE TREASURE ISLANDS (Interactive Map)
      ===================================================================== */}
      <section
        id="chapter-islands"
        className="relative bg-[#080F16] py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="voyage-reveal mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
                Chapter III — The Treasure Islands
              </span>
              <h2 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
                Chart Your Competitions
              </h2>
              <p className="mt-3 max-w-2xl text-sm text-[#A89B85]">
                Select any island on the nautical chart to inspect its events, or
                switch to the searchable grid. Listings currently marked “Demo Listing”
                are demonstration placeholders pending final committee lock.
              </p>
            </div>
            <Link
              href="/events"
              className="btn-galleon inline-flex shrink-0 items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold uppercase tracking-wider"
            >
              View All {events.length} Events
              <ArrowRight className="h-4 w-4 text-[#C6A15B]" />
            </Link>
          </div>

          <TreasureMapExplorer
            categories={categories}
            events={events}
            compactHomeMode
          />
        </div>
      </section>

      {/* =====================================================================
          CHAPTER IV — THE CAPTAIN'S NIGHTS (Pronites)
      ===================================================================== */}
      <section className="relative border-t border-[#8B6239]/35 bg-gradient-to-b from-[#0a1822] via-[#10232D] to-[#080F16] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="voyage-reveal mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
                Chapter IV — The Captain’s Nights
              </span>
              <h2 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
                Pronites
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#A89B85]">
                {config.pronitesNotice}
              </p>
            </div>
            <Link
              href="/pronites"
              className="btn-galleon inline-flex shrink-0 items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold uppercase tracking-wider"
            >
              Explore Pronites
              <Sparkles className="h-4 w-4 text-[#C6A15B]" />
            </Link>
          </div>

          <div className="voyage-reveal grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {artists.map((night) => (
              <div
                key={night.id}
                className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#C6A15B]/45 bg-[#080F16] p-6 shadow-2xl"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(198,161,91,0.22),transparent_65%)]"
                />
                <div className="relative z-10">
                  <span className="font-heading inline-block rounded border border-[#C6A15B]/50 bg-[#30241C] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                    Night 0{night.nightNumber}
                  </span>
                  <p className="mt-2 text-xs font-medium text-[#D8C6A3]">
                    {night.nightDateLabel}
                  </p>
                </div>

                <div className="relative z-10 my-6">
                  {night.isRevealed ? (
                    <>
                      <h3 className="font-display text-2xl text-[#F3E9D2]">
                        {night.stageName}
                      </h3>
                      {night.genre && (
                        <p className="mt-1 text-xs uppercase tracking-wider text-[#C6A15B]">
                          {night.genre}
                        </p>
                      )}
                      {night.bio && (
                        <p className="mt-2 line-clamp-3 text-xs text-[#A89B85]">
                          {night.bio}
                        </p>
                      )}
                    </>
                  ) : (
                    <>
                      <h3 className="font-display text-xl leading-snug text-[#F3E9D2]">
                        An Unforgettable Night Awaits
                      </h3>
                      <p className="font-decorative mt-2 text-sm text-[#C6A15B]">
                        Artist Reveal Coming Soon
                      </p>
                    </>
                  )}
                </div>

                <div className="relative z-10 border-t border-[#8B6239]/40 pt-3 text-xs text-[#A89B85]">
                  <span>{night.venue}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER V — THE ROYAL ALLIANCE (Sponsors)
      ===================================================================== */}
      <section className="relative border-t border-[#8B6239]/35 bg-[#080F16] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="voyage-reveal text-center">
            <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
              Chapter V — The Royal Alliance
            </span>
            <h2 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
              Partners of the Voyage
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-[#A89B85]">
              Allies of Synapse ’27 gain clean, brand-authentic placement without
              visual distortion. Official sponsors appear here once confirmed.
            </p>
          </div>

          {approvedSponsors.length > 0 ? (
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {approvedSponsors.map((sp) => (
                <a
                  key={sp.id}
                  href={sp.websiteUrl || "/sponsors"}
                  target={sp.websiteUrl ? "_blank" : undefined}
                  rel={sp.websiteUrl ? "noopener noreferrer" : undefined}
                  className="flex flex-col items-center justify-center rounded-xl border border-[#8B6239]/60 bg-[#F3E9D2] p-6 text-center text-[#080F16] transition hover:border-[#C6A15B]"
                >
                  <span className="mb-2 rounded bg-[#10232D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C6A15B]">
                    {sp.customTier || sp.tier.replace("_", " ")}
                  </span>
                  {sp.logoUrl ? (
                    <img
                      src={sp.logoUrl}
                      alt={sp.name}
                      className="my-2 max-h-14 w-auto object-contain"
                    />
                  ) : (
                    <span className="font-heading text-lg font-bold">{sp.name}</span>
                  )}
                </a>
              ))}
            </div>
          ) : (
            <div className="voyage-reveal mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                "Title Sponsor",
                "Co-Title Sponsor",
                "Platinum Partner",
                "Associate Sponsor",
              ].map((tier) => (
                <div
                  key={tier}
                  className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#8B6239]/70 bg-[#10232D]/45 p-7 text-center"
                >
                  <Crown className="h-7 w-7 text-[#C6A15B]/75" />
                  <p className="font-heading mt-3 text-sm font-bold uppercase tracking-wider text-[#F3E9D2]">
                    {tier}
                  </p>
                  <p className="mt-1 text-xs text-[#A89B85]">
                    Official Partnership Slot Open
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link
              href="/sponsors"
              className="btn-galleon inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded px-4 py-3 text-center text-xs font-semibold uppercase tracking-[0.14em] sm:px-6"
            >
              <span>Become a Sponsor</span>
              <span className="break-all text-[11px] font-normal lowercase tracking-normal text-[#C6A15B]">
                ({config.sponsorshipEmail})
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 text-[#C6A15B]" />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================================
          CHAPTER VI — JOIN THE VOYAGE (Passes, Location & Final CTAs)
      ===================================================================== */}
      <section className="relative border-t border-[#8B6239]/40 bg-gradient-to-b from-[#10232D] to-[#080F16] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="voyage-reveal grid grid-cols-1 gap-8 rounded-2xl border border-[#C6A15B]/50 bg-[#080F16]/85 p-8 shadow-2xl lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-7">
              <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
                Chapter VI — Join the Voyage
              </span>
              <h2 className="font-display mt-2 text-3xl tracking-[0.06em] text-[#F3E9D2] sm:text-4xl">
                Claim Your Synapse ID &amp; Board the Ship
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A89B85]">
                Create your participant profile to receive your unique Synapse ID,
                assemble event crews, bookmark your 4-day IST schedule, and access
                Boarding Passes as soon as the Organising Committee opens ticket tiers.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/auth/register"
                  className="btn-crimson inline-flex items-center gap-2 rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em]"
                >
                  <Users className="h-4 w-4" />
                  Create Participant Account
                </Link>
                <Link
                  href="/passes"
                  className="btn-galleon inline-flex items-center gap-2 rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em]"
                >
                  <Ticket className="h-4 w-4 text-[#C6A15B]" />
                  Boarding Passes
                </Link>
                <Link
                  href="/contact"
                  className="rounded border border-[#8B6239]/60 px-5 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#F3E9D2] hover:border-[#C6A15B]"
                >
                  Message in a Bottle
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-6 lg:col-span-5">
              <div>
                <h3 className="font-heading text-sm font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
                  Harbour Coordinates
                </h3>
                <p className="mt-3 font-semibold text-[#F3E9D2]">
                  {config.universityName}
                </p>
                <p className="mt-1 text-sm text-[#A89B85]">
                  Near Indroda Circle, Gandhinagar, Gujarat 382007, India
                </p>
                <p className="mt-3 text-xs text-[#C6A15B]">
                  Proposed Dates: {config.proposedDatesLabel} • All times in IST
                </p>
              </div>
              <Link
                href="/schedule"
                className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6A15B] hover:underline"
              >
                Inspect the 4-Day Voyage Map
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
