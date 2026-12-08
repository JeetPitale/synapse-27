import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatIstDateTime } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      category: true,
      schedules: { orderBy: { startTime: "asc" } },
    },
  });

  if (!event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  const lines = [
    "================================================================",
    "SYNAPSE ’27 — PIRATES OF THE CARIBBEAN",
    "Dhirubhai Ambani University (DA-IICT), Gandhinagar, Gujarat",
    "================================================================",
    "",
    `EVENT: ${event.title}`,
    event.subtitle ? `TAGLINE: ${event.subtitle}` : "",
    `ISLAND CATEGORY: ${event.category.islandName} (${event.category.name})`,
    `PARTICIPATION TYPE: ${event.participationType} (Team size: ${event.minTeamSize}–${event.maxTeamSize})`,
    `VENUE: ${event.venue}`,
    `REGISTRATION DEADLINE: ${formatIstDateTime(event.registrationDeadline)}`,
    `STATUS: ${event.isDemoData ? "DEMONSTRATION DATA — SUBJECT TO OFFICIAL CONFIRMATION" : "OFFICIAL"}`,
    "",
    "--- DESCRIPTION ---",
    event.fullDescription,
    "",
    "--- RULES & REGULATIONS ---",
    event.rules,
    "",
    "--- ELIGIBILITY ---",
    event.eligibility,
    "",
    "--- SCHEDULE (IST) ---",
    ...event.schedules.map(
      (s) =>
        `Day ${s.dayNumber} — ${s.roundTitle}: ${formatIstDateTime(s.startTime)} to ${formatIstDateTime(s.endTime)} @ ${s.venue}`
    ),
    "",
    `COORDINATOR: ${event.coordinatorName} (${event.coordinatorContact})`,
    "================================================================",
  ]
    .filter(Boolean)
    .join("\n");

  return new NextResponse(lines, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="${event.slug}-rulebook.txt"`,
    },
  });
}
