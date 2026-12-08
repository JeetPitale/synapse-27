import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { RoleName, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { createQrTicketSignature, sanitizeText, verifySignedQrToken } from "@/lib/security";

const ALLOWED_ROLES: RoleName[] = [
  RoleName.CHECKIN_VOLUNTEER,
  RoleName.EVENT_COORDINATOR,
  RoleName.SUPER_ADMIN,
];

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !ALLOWED_ROLES.includes(user.role.name)) {
    return NextResponse.json({ error: "Volunteer or admin access required." }, { status: 403 });
  }

  const [recentCheckIns, totalTickets, totalCheckedIn] = await Promise.all([
    prisma.checkIn.findMany({
      take: 25,
      orderBy: { checkedInAt: "desc" },
      include: {
        ticket: {
          include: {
            passCategory: true,
            user: { include: { profile: true } },
          },
        },
        volunteer: { include: { profile: true } },
      },
    }),
    prisma.ticket.count(),
    prisma.checkIn.count(),
  ]);

  return NextResponse.json({ recentCheckIns, totalTickets, totalCheckedIn });
}

const scanSchema = z.object({
  token: z.string().min(4).max(500),
  gateName: z.string().min(2).max(80).default("Main Harbour Gate"),
  notes: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !ALLOWED_ROLES.includes(user.role.name)) {
    return NextResponse.json({ error: "Volunteer or admin access required." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = scanSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid ticket code or QR payload." }, { status: 400 });
    }

    const decoded = verifySignedQrToken(parsed.data.token);
    if (!decoded) {
      return NextResponse.json({ error: "Unreadable QR payload." }, { status: 400 });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { ticketCode: decoded.ticketCode },
      include: {
        passCategory: true,
        user: { include: { profile: true } },
        checkIns: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { status: "INVALID", error: "No matching boarding ticket found." },
        { status: 404 }
      );
    }

    const expectedSig = createQrTicketSignature(
      ticket.ticketCode,
      ticket.userId,
      ticket.passCategoryId
    );
    if (decoded.signaturePrefix && !expectedSig.startsWith(decoded.signaturePrefix)) {
      return NextResponse.json(
        { status: "TAMPERED", error: "QR cryptographic signature mismatch." },
        { status: 400 }
      );
    }

    if (ticket.status === TicketStatus.CANCELLED || ticket.status === TicketStatus.EXPIRED) {
      return NextResponse.json(
        { status: ticket.status, error: `Ticket is ${ticket.status.toLowerCase()}.` },
        { status: 409 }
      );
    }

    if (ticket.checkIns.length > 0 || ticket.status === TicketStatus.USED) {
      return NextResponse.json(
        {
          status: "DUPLICATE",
          error: "Duplicate entry blocked: this pass was already checked in.",
          previousCheckIn: ticket.checkIns[0],
          holderName: ticket.user.profile?.fullName || ticket.user.email,
          synapseId: ticket.user.synapseId,
          passName: ticket.passCategory.name,
        },
        { status: 409 }
      );
    }

    const checkIn = await prisma.$transaction(async (tx) => {
      const created = await tx.checkIn.create({
        data: {
          ticketId: ticket.id,
          volunteerId: user.id,
          gateName: sanitizeText(parsed.data.gateName),
          notes: parsed.data.notes ? sanitizeText(parsed.data.notes) : null,
        },
      });
      await tx.ticket.update({
        where: { id: ticket.id },
        data: { status: TicketStatus.USED },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "TICKET_CHECKED_IN",
          entityType: "Ticket",
          entityId: ticket.id,
          details: {
            ticketCode: ticket.ticketCode,
            gateName: parsed.data.gateName,
          },
        },
      });
      return created;
    });

    return NextResponse.json({
      status: "VERIFIED",
      checkIn,
      ticketCode: ticket.ticketCode,
      holderName: ticket.user.profile?.fullName || ticket.user.email,
      synapseId: ticket.user.synapseId,
      passName: ticket.passCategory.name,
    });
  } catch (err) {
    console.error("Check-in error:", err);
    return NextResponse.json({ error: "Unable to complete check-in." }, { status: 500 });
  }
}
