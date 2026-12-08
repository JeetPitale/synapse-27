import { NextRequest, NextResponse } from "next/server";
import { RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { id } = await context.params;
  const reg = await prisma.eventRegistration.findUnique({ where: { id } });
  if (!reg || reg.userId !== user.id) {
    return NextResponse.json({ error: "Registration not found." }, { status: 404 });
  }
  if (reg.status === RegistrationStatus.CANCELLED) {
    return NextResponse.json({ error: "Already cancelled." }, { status: 400 });
  }

  await prisma.$transaction(async (tx) => {
    const wasConfirmed = reg.status === RegistrationStatus.CONFIRMED;
    await tx.eventRegistration.update({
      where: { id: reg.id },
      data: {
        status: RegistrationStatus.CANCELLED,
        cancelledAt: new Date(),
      },
    });

    if (wasConfirmed) {
      const nextWaitlisted = await tx.eventRegistration.findFirst({
        where: {
          eventId: reg.eventId,
          status: RegistrationStatus.WAITLISTED,
        },
        orderBy: { createdAt: "asc" },
      });
      if (nextWaitlisted) {
        await tx.eventRegistration.update({
          where: { id: nextWaitlisted.id },
          data: { status: RegistrationStatus.CONFIRMED },
        });
      }
    }
  });

  return NextResponse.json({ ok: true });
}
