"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Bookmark, BookmarkCheck, Calendar, Clock, MapPin } from "lucide-react";
import { formatIstTime } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";

interface ScheduleEntry {
  id: string;
  dayNumber: number;
  roundTitle: string;
  startTime: string;
  endTime: string;
  venue: string;
  status: string;
  event: {
    id: string;
    slug: string;
    title: string;
    isDemoData: boolean;
    category: {
      slug: string;
      name: string;
      islandName: string;
    };
  };
}

interface Props {
  schedules: ScheduleEntry[];
  categories: Array<{ slug: string; name: string; islandName: string }>;
}

const DAY_LABELS: Record<number, string> = {
  1: "Day 1 • 4 Mar 2027",
  2: "Day 2 • 5 Mar 2027",
  3: "Day 3 • 6 Mar 2027",
  4: "Day 4 • 7 Mar 2027",
};

export function VoyageScheduleClient({ schedules, categories }: Props) {
  const { user } = useAuth();
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [venueFilter, setVenueFilter] = useState<string>("all");
  const [bookmarkedIds, setBookmarkedIds] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!user) return;
    fetch("/api/bookmarks")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.bookmarks)) {
          setBookmarkedIds(new Set(d.bookmarks));
        }
      })
      .catch(() => {});
  }, [user]);

  const venues = useMemo(
    () => Array.from(new Set(schedules.map((s) => s.venue))).sort(),
    [schedules]
  );

  const visibleEntries = useMemo(() => {
    return schedules.filter((s) => {
      if (s.dayNumber !== selectedDay) return false;
      if (categoryFilter !== "all" && s.event.category.slug !== categoryFilter) {
        return false;
      }
      if (venueFilter !== "all" && s.venue !== venueFilter) return false;
      return true;
    });
  }, [schedules, selectedDay, categoryFilter, venueFilter]);

  const toggleBookmark = async (eventId: string) => {
    if (!user) {
      setFeedback("Sign in to save events to your personalised My Voyage itinerary.");
      return;
    }
    setFeedback("");
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
    const data = await res.json();
    if (res.ok) {
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (data.bookmarked) next.add(eventId);
        else next.delete(eventId);
        return next;
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Day Tabs */}
      <div
        role="tablist"
        aria-label="Festival days"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
      >
        {[1, 2, 3, 4].map((day) => {
          const active = selectedDay === day;
          return (
            <button
              key={day}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setSelectedDay(day)}
              className={`rounded-xl border px-4 py-3 text-left transition ${
                active
                  ? "border-[#C6A15B] bg-[#30241C] text-[#F3E9D2] shadow-lg"
                  : "border-[#8B6239]/50 bg-[#10232D]/70 text-[#A89B85] hover:border-[#C6A15B]"
              }`}
            >
              <span className="font-heading block text-xs font-bold uppercase tracking-wider text-[#C6A15B]">
                Voyage Day 0{day}
              </span>
              <span className="mt-0.5 block text-sm font-medium">
                {DAY_LABELS[day].split("•")[1]?.trim()}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#8B6239]/50 bg-[#10232D]/75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          <div className="min-w-0">
            <label htmlFor="cat-filter" className="sr-only">
              Filter by Island Category
            </label>
            <select
              id="cat-filter"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full max-w-full rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-xs text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none sm:w-auto"
            >
              <option value="all">All Islands</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.islandName}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label htmlFor="venue-filter" className="sr-only">
              Filter by Venue
            </label>
            <select
              id="venue-filter"
              value={venueFilter}
              onChange={(e) => setVenueFilter(e.target.value)}
              className="w-full max-w-full truncate rounded border border-[#8B6239]/60 bg-[#080F16] px-3 py-2 text-xs text-[#F3E9D2] focus:border-[#C6A15B] focus:outline-none sm:w-auto"
            >
              <option value="all">All Campus Venues</option>
              {venues.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
        <span className="text-xs text-[#C6A15B]">
          All timings displayed in Indian Standard Time (IST)
        </span>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#C6A15B]/50 bg-[#30241C] px-4 py-3 text-xs text-[#F3E9D2]">
          {feedback}{" "}
          <Link href="/auth/login" className="font-bold text-[#C6A15B] underline">
            Sign In
          </Link>
        </div>
      )}

      {/* Timeline */}
      {visibleEntries.length === 0 ? (
        <div className="rounded-xl border border-[#8B6239]/50 bg-[#10232D]/60 p-10 text-center text-sm text-[#A89B85]">
          No schedule entries match the selected filters for Day {selectedDay}.
        </div>
      ) : (
        <div className="relative space-y-4 border-l-2 border-[#C6A15B]/50 pl-4 sm:pl-6">
          {visibleEntries.map((entry) => {
            const isBookmarked = bookmarkedIds.has(entry.event.id);
            return (
              <article
                key={entry.id}
                className="relative flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-[#8B6239]/55 bg-[#10232D]/85 p-4 shadow-md sm:flex-row sm:items-center sm:p-5"
              >
                <span className="absolute -left-[23px] top-6 h-3.5 w-3.5 rounded-full border-2 border-[#C6A15B] bg-[#742B2B] sm:-left-[31px]" />

                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#30241C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C6A15B]">
                      {entry.event.category.islandName}
                    </span>
                    <span className="rounded border border-[#8B6239]/50 px-2 py-0.5 text-[10px] text-[#D8C6A3]">
                      {entry.status}
                    </span>
                  </div>

                  <h3 className="font-heading text-lg font-bold text-[#F3E9D2]">
                    {entry.event.title}
                  </h3>
                  <p className="text-xs text-[#C6A15B]">{entry.roundTitle}</p>

                  <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#A89B85]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#C6A15B]" />
                      {formatIstTime(entry.startTime)} – {formatIstTime(entry.endTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#C6A15B]" />
                      {entry.venue}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleBookmark(entry.event.id)}
                    aria-pressed={isBookmarked}
                    aria-label={
                      isBookmarked
                        ? `Remove ${entry.event.title} from itinerary`
                        : `Bookmark ${entry.event.title}`
                    }
                    className={`inline-flex items-center gap-1.5 rounded border px-3 py-2 text-xs font-semibold transition ${
                      isBookmarked
                        ? "border-[#C6A15B] bg-[#C6A15B] text-[#080F16]"
                        : "border-[#8B6239]/60 bg-[#080F16] text-[#F3E9D2] hover:border-[#C6A15B]"
                    }`}
                  >
                    {isBookmarked ? (
                      <>
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Bookmark className="h-3.5 w-3.5" />
                        Bookmark
                      </>
                    )}
                  </button>
                  <Link
                    href={`/events/${entry.event.slug}`}
                    className="btn-galleon inline-flex items-center gap-1.5 rounded px-3.5 py-2 text-xs font-semibold uppercase tracking-wider"
                  >
                    <Calendar className="h-3.5 w-3.5 text-[#C6A15B]" />
                    Details
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
