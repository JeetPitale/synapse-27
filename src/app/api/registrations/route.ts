import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { RegistrationStatus, RegistrationType, TeamInviteStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateTeamInviteCode, getCurrentUser } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";
import { sendTransactionalEmail } from "@/lib/email";

const registerEventSchema = z.object({
  eventId: z.string().min(1),
  mode: z.enum(["INDIVIDUAL", "CREATE_TEAM", "JOIN_TEAM"]),
  teamName: z.string().min(2).max(60).optional(),
  inviteCode: z.string().min(4).max(30).optional(),
  memberEmails: z.array(z.string().email()).max(15).optional(),
  notes: z.string().max(400).optional(),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const registrations = await prisma.eventRegistration.findMany({
    where: { userId: user.id },
    include: {
      event: {
        include: {
          category: true,
          schedules: { orderBy: { startTime: "asc" } },
        },
      },
      team: {
        include: {
          leader: { include: { profile: true } },
          members: { include: { user: { include: { profile: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ registrations });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to register." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = registerEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration input.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { eventId, mode, teamName, inviteCode, memberEmails, notes } = parsed.data;

    const result = await prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event || event.isArchived) {
        throw new Error("EVENT_NOT_FOUND");
      }
      if (!event.registrationOpen) {
        throw new Error("REGISTRATION_CLOSED");
      }
      if (event.registrationDeadline < new Date()) {
        throw new Error("DEADLINE_PASSED");
      }

      if (mode === "INDIVIDUAL" && event.participationType === RegistrationType.TEAM) {
        throw new Error("TEAM_REQUIRED");
      }
      if (
        (mode === "CREATE_TEAM" || mode === "JOIN_TEAM") &&
        event.participationType === RegistrationType.INDIVIDUAL
      ) {
        throw new Error("INDIVIDUAL_ONLY");
      }

      const existingReg = await tx.eventRegistration.findUnique({
        where: { userId_eventId: { userId: user.id, eventId: event.id } },
      });
      if (existingReg && existingReg.status !== RegistrationStatus.CANCELLED) {
        throw new Error("ALREADY_REGISTERED");
      }

      const confirmedCount = await tx.eventRegistration.count({
        where: { eventId: event.id, status: RegistrationStatus.CONFIRMED },
      });

      let regStatus: RegistrationStatus = RegistrationStatus.CONFIRMED;
      if (confirmedCount >= event.maxParticipants) {
        if (event.waitlistEnabled) {
          regStatus = RegistrationStatus.WAITLISTED;
        } else {
          throw new Error("EVENT_FULL");
        }
      }

      let teamId: string | null = null;

      if (mode === "CREATE_TEAM") {
        if (!teamName) throw new Error("TEAM_NAME_REQUIRED");
        const cleanTeamName = sanitizeText(teamName);
        const dupTeam = await tx.team.findUnique({
          where: { eventId_name: { eventId: event.id, name: cleanTeamName } },
        });
        if (dupTeam) throw new Error("TEAM_NAME_TAKEN");

        const code = generateTeamInviteCode();
        const uniqueEmails = Array.from(
          new Set(
            (memberEmails || [])
              .map((e) => e.trim().toLowerCase())
              .filter((e) => e && e !== user.email.toLowerCase())
          )
        );
        if (1 + uniqueEmails.length > event.maxTeamSize) {
          throw new Error("TEAM_SIZE_EXCEEDED");
        }

        const createdTeam = await tx.team.create({
          data: {
            name: cleanTeamName,
            inviteCode: code,
            eventId: event.id,
            leaderId: user.id,
            members: {
              create: [
                {
                  userId: user.id,
                  email: user.email,
                  roleLabel: "Captain",
                  status: TeamInviteStatus.JOINED,
                  joinedAt: new Date(),
                },
                ...uniqueEmails.map((em) => ({
                  email: em,
                  roleLabel: "Crew Member",
                  status: TeamInviteStatus.INVITED,
                })),
              ],
            },
          },
        });
        teamId = createdTeam.id;
      } else if (mode === "JOIN_TEAM") {
        if (!inviteCode) throw new Error("INVITE_CODE_REQUIRED");
        const team = await tx.team.findUnique({
          where: { inviteCode: inviteCode.trim().toUpperCase() },
          include: { members: true },
        });
        if (!team || team.eventId !== event.id) {
          throw new Error("TEAM_NOT_FOUND");
        }
        const joinedCount = team.members.filter(
          (m) => m.status === TeamInviteStatus.JOINED
        ).length;
        const alreadyMember = team.members.find(
          (m) => m.userId === user.id || m.email.toLowerCase() === user.email.toLowerCase()
        );
        if (!alreadyMember && joinedCount >= event.maxTeamSize) {
          throw new Error("TEAM_FULL");
        }

        if (alreadyMember) {
          await tx.teamMember.update({
            where: { id: alreadyMember.id },
            data: {
              userId: user.id,
              status: TeamInviteStatus.JOINED,
              joinedAt: new Date(),
            },
          });
        } else {
          await tx.teamMember.create({
            data: {
              teamId: team.id,
              userId: user.id,
              email: user.email,
              roleLabel: "Crew Member",
              status: TeamInviteStatus.JOINED,
              joinedAt: new Date(),
            },
          });
        }
        teamId = team.id;
      }

      const registration = existingReg
        ? await tx.eventRegistration.update({
            where: { id: existingReg.id },
            data: {
              status: regStatus,
              teamId,
              notes: notes ? sanitizeText(notes) : null,
              cancelledAt: null,
            },
            include: { event: true, team: true },
          })
        : await tx.eventRegistration.create({
            data: {
              userId: user.id,
              eventId: event.id,
              teamId,
              status: regStatus,
              notes: notes ? sanitizeText(notes) : null,
            },
            include: { event: true, team: true },
          });

      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "EVENT_REGISTERED",
          entityType: "EventRegistration",
          entityId: registration.id,
          details: { eventSlug: event.slug, status: regStatus, mode },
        },
      });

      return registration;
    });

    await sendTransactionalEmail({
      to: user.email,
      subject: `Synapse ’27 Registration ${result.status}: ${result.event.title}`,
      text: `Ahoy ${user.profile?.fullName || user.synapseId}, your registration for ${result.event.title} is ${result.status}.${result.team ? ` Team: ${result.team.name} (Invite Code: ${result.team.inviteCode})` : ""}`,
      html: `<p>Ahoy <strong>${user.profile?.fullName || user.synapseId}</strong>,</p><p>Your registration for <strong>${result.event.title}</strong> is <strong>${result.status}</strong>.</p>${result.team ? `<p>Crew: <strong>${result.team.name}</strong> | Invite Code: <code>${result.team.inviteCode}</code></p>` : ""}`,
    });

    return NextResponse.json({ registration: result }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "UNKNOWN";
    const errorMap: Record<string, { message: string; status: number }> = {
      EVENT_NOT_FOUND: { message: "Event not found or archived.", status: 404 },
      REGISTRATION_CLOSED: { message: "Registrations are currently closed for this event.", status: 400 },
      DEADLINE_PASSED: { message: "Registration deadline has passed.", status: 400 },
      TEAM_REQUIRED: { message: "This event requires team registration.", status: 400 },
      INDIVIDUAL_ONLY: { message: "This event is for individual participation only.", status: 400 },
      ALREADY_REGISTERED: { message: "You are already registered for this event.", status: 409 },
      EVENT_FULL: { message: "Event has reached maximum participant capacity.", status: 409 },
      TEAM_NAME_REQUIRED: { message: "Please enter a crew/team name.", status: 400 },
      TEAM_NAME_TAKEN: { message: "That crew name is already taken for this event.", status: 409 },
      TEAM_SIZE_EXCEEDED: { message: "Invited crew exceeds maximum team size.", status: 400 },
      INVITE_CODE_REQUIRED: { message: "Please provide a valid team invite code.", status: 400 },
      TEAM_NOT_FOUND: { message: "No matching crew found for this invite code.", status: 404 },
      TEAM_FULL: { message: "This crew is already at maximum capacity.", status: 409 },
    };
    const mapped = errorMap[msg];
    if (mapped) {
      return NextResponse.json({ error: mapped.message }, { status: mapped.status });
    }
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Unable to complete event registration." }, { status: 500 });
  }
}
