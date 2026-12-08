import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { TeamInviteStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const inviteSchema = z.object({
  teamId: z.string().min(1),
  email: z.string().email(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = inviteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid team and email required." }, { status: 400 });
  }

  const team = await prisma.team.findUnique({
    where: { id: parsed.data.teamId },
    include: { event: true, members: true },
  });
  if (!team || team.leaderId !== user.id) {
    return NextResponse.json({ error: "Only the crew captain can invite members." }, { status: 403 });
  }
  if (team.members.length >= team.event.maxTeamSize) {
    return NextResponse.json({ error: "Maximum team capacity reached." }, { status: 409 });
  }

  const email = parsed.data.email.trim().toLowerCase();
  const invitedUser = await prisma.user.findUnique({ where: { email } });

  const member = await prisma.teamMember.upsert({
    where: { teamId_email: { teamId: team.id, email } },
    update: {},
    create: {
      teamId: team.id,
      email,
      userId: invitedUser?.id || null,
      status: TeamInviteStatus.INVITED,
    },
  });

  return NextResponse.json({ member }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const memberId = searchParams.get("memberId");
  if (!memberId) {
    return NextResponse.json({ error: "memberId required." }, { status: 400 });
  }

  const member = await prisma.teamMember.findUnique({
    where: { id: memberId },
    include: { team: true },
  });
  if (!member) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }
  if (member.team.leaderId !== user.id && member.userId !== user.id) {
    return NextResponse.json({ error: "Permission denied." }, { status: 403 });
  }
  if (member.userId === member.team.leaderId) {
    return NextResponse.json({ error: "Crew captain cannot be removed directly." }, { status: 400 });
  }

  await prisma.teamMember.delete({ where: { id: memberId } });
  return NextResponse.json({ ok: true });
}
