import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Download,
  Mail,
  MapPin,
  ShieldCheck,
  Trophy,
  Users,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatInr, formatIstDateTime } from "@/lib/utils";
import { EventRegisterPanel } from "@/components/events/EventRegisterPanel";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({ where: { slug } });
  if (!event) return { title: "Event Not Found" };
  return {
    title: event.title,
    description: event.shortDescription,
  };
}

export default async function EventDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      category: true,
      schedules: { orderBy: { startTime: "asc" } },
      _count: {
        select: {
          registrations: { where: { status: "CONFIRMED" } },
        },
      },
    },
  });

  if (!event || event.isArchived) {
    notFound();
  }

  const spotsRemaining = Math.max(
    0,
    event.maxParticipants - event._count.registrations
  );

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#C6A15B] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Treasure Islands
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Main Event Details */}
          <div className="space-y-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#C6A15B]/50 bg-[#30241C] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#C6A15B]">
                  {event.category.islandName}
                </span>
                {event.isDemoData ? (
                  <span className="rounded-full border border-[#A89B85]/50 px-3 py-1 text-xs text-[#A89B85]">
                    Demonstration Data — Subject to Official Confirmation
                  </span>
                ) : (
                  <span className="rounded-full border border-[#C6A15B]/50 px-3 py-1 text-xs text-[#D8C6A3]">
                    Official Synapse Catalog • 2027 Schedule Tentative
                  </span>
                )}
              </div>

              <h1 className="font-display mt-4 text-3xl tracking-[0.06em] text-[#F3E9D2] sm:text-5xl">
                {event.title}
              </h1>
              {event.subtitle && (
                <p className="font-decorative mt-2 text-lg text-[#C6A15B]">
                  {event.subtitle}
                </p>
              )}
            </div>

            {/* Key Facts */}
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#8B6239]/60 bg-[#10232D]/75 p-5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#A89B85]">
                    Venue
                  </span>
                  <span className="text-[#F3E9D2]">{event.venue}</span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#A89B85]">
                    Participation &amp; Team Size
                  </span>
                  <span className="text-[#F3E9D2]">
                    {event.participationType} ({event.minTeamSize}–{event.maxTeamSize}{" "}
                    members)
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#A89B85]">
                    Registration Deadline (IST)
                  </span>
                  <span className="text-[#F3E9D2]">
                    {formatIstDateTime(event.registrationDeadline)}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Trophy className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A15B]" />
                <div>
                  <span className="block text-[11px] uppercase tracking-wider text-[#A89B85]">
                    Fee &amp; Prizes
                  </span>
                  <span className="text-[#F3E9D2]">
                    {event.registrationFeeInr > 0
                      ? formatInr(event.registrationFeeInr)
                      : "Free Entry"}{" "}
                    • {event.prizeSummary || "TBA"}
                  </span>
                </div>
              </div>
            </div>

            {/* Full Description */}
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold text-[#C6A15B]">
                Expedition Briefing
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#D8C6A3]">
                {event.fullDescription}
              </p>
            </section>

            {/* Rules & Regulations */}
            <section className="parchment-surface rounded-xl border-2 border-[#8B6239] p-6">
              <h2 className="font-heading text-lg font-bold text-[#742B2B]">
                Rules &amp; Code of the Sea
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#21160f]">
                {event.rules}
              </p>
              <div className="mt-4 border-t border-[#8B6239]/40 pt-3 text-xs text-[#3a281d]">
                <strong className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#742B2B]" />
                  Eligibility:
                </strong>{" "}
                {event.eligibility}
              </div>
            </section>

            {/* Schedule */}
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold text-[#C6A15B]">
                Event Schedule (IST)
              </h2>
              <div className="space-y-2.5">
                {event.schedules.map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#8B6239]/50 bg-[#10232D] px-4 py-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#F3E9D2]">
                        Day {s.dayNumber}: {s.roundTitle}
                      </span>
                      <p className="text-xs text-[#A89B85]">{s.venue}</p>
                    </div>
                    <span className="text-xs text-[#C6A15B]">
                      {formatIstDateTime(s.startTime)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Rulebook & Coordinator */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#8B6239]/50 bg-[#10232D]/70 p-5">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-5 w-5 text-[#C6A15B]" />
                <div>
                  <p className="font-semibold text-[#F3E9D2]">
                    {event.coordinatorName}
                  </p>
                  <p className="text-xs text-[#A89B85]">
                    {event.coordinatorContact}
                  </p>
                </div>
              </div>
              <a
                href={`/api/events/${event.slug}/rulebook`}
                className="btn-galleon inline-flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
              >
                <Download className="h-4 w-4 text-[#C6A15B]" />
                Download Rulebook
              </a>
            </div>
          </div>

          {/* Right Sidebar: Server-validated Registration */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 space-y-4">
              <EventRegisterPanel
                eventId={event.id}
                eventTitle={event.title}
                participationType={event.participationType}
                minTeamSize={event.minTeamSize}
                maxTeamSize={event.maxTeamSize}
                registrationOpen={event.registrationOpen}
                spotsRemaining={spotsRemaining}
                waitlistEnabled={event.waitlistEnabled}
              />

              <div className="rounded-xl border border-[#8B6239]/40 bg-[#10232D]/60 p-4 text-xs text-[#A89B85]">
                Capacity: {event._count.registrations} / {event.maxParticipants}{" "}
                confirmed ({spotsRemaining} remaining)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
