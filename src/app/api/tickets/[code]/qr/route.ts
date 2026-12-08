import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getCurrentUser, isStaffRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { code } = await context.params;
  const ticket = await prisma.ticket.findUnique({
    where: { ticketCode: code },
    include: { passCategory: true },
  });

  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found." }, { status: 404 });
  }

  if (ticket.userId !== user.id && !isStaffRole(user.role.name)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const qrDataUrl = await QRCode.toDataURL(ticket.qrPayload, {
    width: 320,
    margin: 2,
    color: {
      dark: "#080F16",
      light: "#F3E9D2",
    },
  });

  return NextResponse.json({
    ticketCode: ticket.ticketCode,
    passName: ticket.passCategory.name,
    status: ticket.status,
    qrDataUrl,
  });
}
