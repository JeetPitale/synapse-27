"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Anchor,
  ChevronDown,
  Compass,
  MapPin,
  Search,
  Sparkles,
  Users,
  Calendar,
} from "lucide-react";
import { formatIstDateTime } from "@/lib/utils";

export interface EventSummary {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  shortDescription: string;
  participationType: string;
  minTeamSize: number;
  maxTeamSize: number;
  registrationFeeInr: number;
  maxParticipants: number;
  registrationOpen: boolean;
  venue: string;
  isDemoData: boolean;
  category: {
    id: string;
    slug: string;
    name: string;
    islandName: string;
    description: string;
    landmark: string;
    mapX: number;
    mapY: number;
  };
  schedules: Array<{
    id: string;
    dayNumber: number;
    startTime: string | Date;
  }>;
  _count: {
    registrations: number;
  };
}

export interface IslandCategory {
  id: string;
  slug: string;
  name: string;
  islandName: string;
  description: string;
  landmark: string;
  mapX: number;
  mapY: number;
}

interface Props {
  categories: IslandCategory[];
  events: EventSummary[];
  compactHomeMode?: boolean;
}

export function TreasureMapExplorer({
  categories,
  events,
}: Props) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    categories[0]?.slug || "all"
  );
  const [selectedTrack, setSelectedTrack] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"map" | "grid">("map");
  const [search, setSearch] = useState("");
  const scrollListRef = useRef<HTMLDivElement>(null);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const tracks = useMemo(() => {
    const standardTracks = [
      "Dance Events",
      "Music Events",
      "Theater",
      "Fashion",
      "Photo and Art",
      "Gaming Events",
      "Fun Events",
      "Technical Events",
      "Informal Events",
      "Formal Events",
    ];
    return standardTracks.filter((t) =>
      events.some((ev) => ev.subtitle === t)
    );
  }, [events]);

  const activeIsland = useMemo(
    () => categories.find((c) => c.slug === selectedSlug) || categories[0],
    [categories, selectedSlug]
  );

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      const matchesCat =
        viewMode === "map"
          ? !activeIsland || ev.category.slug === activeIsland.slug
          : selectedSlug === "all" || ev.category.slug === selectedSlug;
      const matchesTrack =
        viewMode === "map" ||
        selectedTrack === "all" ||
        ev.subtitle === selectedTrack;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        (ev.subtitle || "").toLowerCase().includes(q) ||
        ev.shortDescription.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.islandName.toLowerCase().includes(q);
      return matchesCat && matchesTrack && matchesQuery;
    });
  }, [events, activeIsland, selectedSlug, selectedTrack, search, viewMode]);

  const updateScrollCue = useCallback(() => {
    const el = scrollListRef.current;
    if (!el) return;
    setCanScrollDown(el.scrollHeight - el.clientHeight - el.scrollTop > 8);
  }, []);

  useEffect(() => {
    const el = scrollListRef.current;
    if (!el) return;
    el.scrollTop = 0;
    const raf = requestAnimationFrame(updateScrollCue);
    window.addEventListener("resize", updateScrollCue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateScrollCue);
    };
  }, [activeIsland?.slug, filteredEvents.length, viewMode, updateScrollCue]);

  const scrollEventsDown = () => {
    scrollListRef.current?.scrollBy({ top: 180, behavior: "smooth" });
  };

  return (
    <div className="space-y-8">
      {/* Controls Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#8B6239]/50 bg-[#10232D]/80 p-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setViewMode("map");
              if (selectedSlug === "all" && categories[0]) {
                setSelectedSlug(categories[0].slug);
              }
            }}
            className={`inline-flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              viewMode === "map"
                ? "bg-[#C6A15B] text-[#080F16]"
                : "border border-[#8B6239]/50 text-[#F3E9D2] hover:border-[#C6A15B]"
            }`}
          >
            <Compass className="h-4 w-4" />
            Treasure Map
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("grid");
              setSelectedSlug("all");
            }}
            className={`inline-flex items-center gap-2 rounded px-3.5 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              viewMode === "grid"
                ? "bg-[#C6A15B] text-[#080F16]"
                : "border border-[#8B6239]/50 text-[#F3E9D2] hover:border-[#C6A15B]"
            }`}
          >
            <Anchor className="h-4 w-4" />
            All Events Grid
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A89B85]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value.trim()) {
                setViewMode("grid");
                setSelectedSlug("all");
              }
            }}
            placeholder="Search islands, events, venues…"
            aria-label="Search events"
            className="w-full rounded border border-[#8B6239]/60 bg-[#080F16] py-2 pl-9 pr-3 text-sm text-[#F3E9D2] placeholder-[#A89B85] focus:border-[#C6A15B] focus:outline-none"
          />
        </div>
      </div>

      {/* Interactive Map View (Desktop & Tablet, with Island Pills on Mobile) */}
      {viewMode === "map" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Map Canvas */}
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#8B6239]/70 bg-[#0a1822] shadow-2xl lg:col-span-7 lg:self-start">
            <div className="relative aspect-[16/10] w-full">
              <img
                src="/images/treasure-map-chart.jpg"
                alt="Interactive Synapse 27 Treasure Map of the Five Islands"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-[#080F16]/20" />

              {/* Animated Dotted Maritime Route Lines */}
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <path
                  d="M 28 31 Q 36 22 44 25 T 72 29 Q 64 46 48 54 T 76 72"
                  fill="none"
                  stroke="#C6A15B"
                  strokeWidth="0.45"
                  strokeDasharray="1.4 1.2"
                  opacity="0.85"
                />
              </svg>

              {/* Island Markers */}
              {categories.map((cat) => {
                const isSelected = activeIsland?.slug === cat.slug;
                const count = events.filter((e) => e.category.slug === cat.slug).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedSlug(cat.slug)}
                    style={{ left: `${cat.mapX}%`, top: `${cat.mapY}%` }}
                    aria-label={`${cat.islandName} (${count} events)`}
                    aria-pressed={isSelected}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-all focus-visible:outline-[#F3E9D2] ${
                      isSelected ? "z-20 scale-110" : "z-10 hover:scale-105"
                    }`}
                  >
                    <span
                      className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-lg sm:h-11 sm:w-11 ${
                        isSelected
                          ? "border-[#F3E9D2] bg-[#742B2B] text-[#F3E9D2] ring-4 ring-[#C6A15B]/45"
                          : "border-[#C6A15B] bg-[#080F16]/90 text-[#C6A15B]"
                      }`}
                    >
                      <MapPin className="h-4 w-4 sm:h-5 sm:w-5" />
                    </span>
                    <span className="mt-1 hidden whitespace-nowrap rounded border border-[#C6A15B]/60 bg-[#080F16]/92 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F3E9D2] shadow sm:block sm:text-xs">
                      {cat.islandName} ({count})
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap rounded border border-[#C6A15B]/60 bg-[#080F16]/92 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#F3E9D2] shadow sm:hidden">
                      {cat.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Island Dossier */}
          {activeIsland && (
            <div className="lg:col-span-5 lg:relative">
              <div className="flex flex-col rounded-2xl border border-[#C6A15B]/50 bg-[#10232D]/90 p-5 shadow-xl sm:p-6 lg:absolute lg:inset-0">
                <div className="shrink-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A15B]/50 bg-[#30241C] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C6A15B]">
                      <Sparkles className="h-3 w-3" />
                      {activeIsland.landmark}
                    </span>
                    <span className="text-xs text-[#A89B85]">
                      {filteredEvents.length} Events
                    </span>
                  </div>

                  <h3 className="font-display mt-3 text-2xl tracking-wider text-[#F3E9D2]">
                    {activeIsland.islandName}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#A89B85] sm:text-sm">
                    {activeIsland.description}
                  </p>

                  <div className="rope-divider my-4" />
                </div>

                {/* Independently scrollable event list matched to map height */}
                <div className="relative flex min-h-0 flex-1 flex-col">
                  <div
                    ref={scrollListRef}
                    onScroll={updateScrollCue}
                    className="scrollbar-gold min-h-0 flex-1 space-y-2.5 overflow-y-auto pr-1.5 max-h-[340px] lg:max-h-none"
                  >
                    {filteredEvents.map((ev) => (
                      <Link
                        key={ev.id}
                        href={`/events/${ev.slug}`}
                        className="block rounded-lg border border-[#8B6239]/50 bg-[#080F16]/80 p-3.5 transition hover:border-[#C6A15B]"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-heading text-sm font-semibold text-[#F3E9D2]">
                            {ev.title}
                          </h4>
                          <span className="shrink-0 rounded bg-[#30241C] px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#C6A15B]">
                            {ev.participationType}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-[#A89B85]">
                          {ev.shortDescription}
                        </p>
                      </Link>
                    ))}
                  </div>

                  {canScrollDown && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center justify-end bg-gradient-to-t from-[#10232D] via-[#10232D]/80 to-transparent pt-8 pb-1">
                      <button
                        type="button"
                        onClick={scrollEventsDown}
                        aria-label="Scroll down for more events"
                        className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[#C6A15B]/70 bg-[#080F16]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#C6A15B] shadow-lg transition hover:border-[#F3E9D2] hover:text-[#F3E9D2]"
                      >
                        <span>More Events</span>
                        <ChevronDown className="h-3.5 w-3.5 animate-bounce" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex shrink-0 flex-wrap gap-2 border-t border-[#8B6239]/35 pt-3">
                  {categories.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedSlug(c.slug)}
                      className={`rounded px-2.5 py-1 text-[11px] font-medium transition ${
                        c.slug === activeIsland.slug
                          ? "bg-[#C6A15B] text-[#080F16]"
                          : "border border-[#8B6239]/40 text-[#A89B85] hover:text-[#F3E9D2]"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Searchable Event Grid (Only rendered when All Events Grid mode is active) */}
      {viewMode === "grid" && (
        <div className="space-y-5">
          {viewMode === "grid" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedSlug("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                    selectedSlug === "all"
                      ? "bg-[#C6A15B] text-[#080F16]"
                      : "border border-[#8B6239]/50 text-[#F3E9D2]"
                  }`}
                >
                  All Islands
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedSlug(c.slug)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                      selectedSlug === c.slug
                        ? "bg-[#C6A15B] text-[#080F16]"
                        : "border border-[#8B6239]/50 text-[#F3E9D2]"
                    }`}
                  >
                    {c.islandName}
                  </button>
                ))}
              </div>

              {tracks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A89B85]">
                    Track:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTrack("all")}
                    className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                      selectedTrack === "all"
                        ? "bg-[#742B2B] text-[#F3E9D2]"
                        : "border border-[#8B6239]/40 text-[#A89B85] hover:text-[#F3E9D2]"
                    }`}
                  >
                    All Tracks
                  </button>
                  {tracks.map((tr) => (
                    <button
                      key={tr}
                      type="button"
                      onClick={() => setSelectedTrack(tr)}
                      className={`rounded px-2.5 py-1 text-[11px] font-medium ${
                        selectedTrack === tr
                          ? "bg-[#742B2B] text-[#F3E9D2]"
                          : "border border-[#8B6239]/40 text-[#A89B85] hover:text-[#F3E9D2]"
                      }`}
                    >
                      {tr}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/70 p-10 text-center">
              <p className="font-heading text-lg text-[#F3E9D2]">
                No charted events match your search.
              </p>
              <p className="mt-1 text-sm text-[#A89B85]">
                Try clearing filters or selecting another Treasure Island.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((ev) => {
                const firstSlot = ev.schedules[0];
                const spotsLeft = Math.max(
                  0,
                  ev.maxParticipants - ev._count.registrations
                );
                return (
                  <article
                    key={ev.id}
                    className="flex flex-col justify-between rounded-xl border border-[#8B6239]/60 bg-gradient-to-b from-[#10232D] to-[#0a161f] p-5 shadow-lg transition hover:border-[#C6A15B]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full border border-[#C6A15B]/40 bg-[#30241C] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#C6A15B]">
                          {ev.category.islandName}
                        </span>
                        {ev.isDemoData ? (
                          <span className="rounded border border-[#A89B85]/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#A89B85]">
                            Demo Listing
                          </span>
                        ) : (
                          ev.subtitle && (
                            <span className="rounded border border-[#C6A15B]/40 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#D8C6A3]">
                              {ev.subtitle}
                            </span>
                          )
                        )}
                      </div>

                      <h3 className="font-heading mt-3 text-lg font-bold text-[#F3E9D2]">
                        {ev.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm text-[#A89B85]">
                        {ev.shortDescription}
                      </p>

                      <dl className="mt-4 space-y-1.5 border-t border-[#8B6239]/30 pt-3 text-xs text-[#A89B85]">
                        {firstSlot && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                            <dt className="sr-only">Date</dt>
                            <dd>{formatIstDateTime(firstSlot.startTime)}</dd>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                          <dt className="sr-only">Venue</dt>
                          <dd>{ev.venue}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-3.5 w-3.5 text-[#C6A15B]" />
                          <dt className="sr-only">Team Size</dt>
                          <dd>
                            {ev.participationType === "INDIVIDUAL"
                              ? "Solo"
                              : `Crew: ${ev.minTeamSize}–${ev.maxTeamSize}`}{" "}
                            • {spotsLeft} slots left
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 flex items-center gap-2.5 pt-2">
                      <Link
                        href={`/events/${ev.slug}`}
                        className="btn-galleon flex-1 rounded px-3 py-2 text-center text-xs font-semibold uppercase tracking-wider"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/events/${ev.slug}#register-panel`}
                        className="btn-crimson rounded px-3.5 py-2 text-xs font-semibold uppercase tracking-wider"
                      >
                        {ev.registrationOpen ? "Register" : "Closed"}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
