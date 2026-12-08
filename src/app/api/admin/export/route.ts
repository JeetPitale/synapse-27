import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canAccessAdminSection, getCurrentUser } from "@/lib/auth";

function csvCell(val: unknown): string {
  const s = String(val ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "registrations";

  if (type === "registrations") {
    if (!canAccessAdminSection(user.role.name, "registrations")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const rows = await prisma.eventRegistration.findMany({
      include: {
        event: true,
        user: { include: { profile: true } },
        team: true,
      },
      orderBy: { createdAt: "desc" },
    });
    const header = ["SynapseID", "Name", "Email", "College", "Event", "Team", "Status", "CreatedAt"];
    const lines = [
      header.join(","),
      ...rows.map((r) =>
        [
          r.user.synapseId,
          r.user.profile?.fullName || "",
          r.user.email,
          r.user.profile?.college || "",
          r.event.title,
          r.team?.name || "Individual",
          r.status,
          r.createdAt.toISOString(),
        ]
          .map(csvCell)
          .join(",")
      ),
    ];
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="synapse27-registrations.csv"',
      },
    });
  }

  if (type === "payments") {
    if (!canAccessAdminSection(user.role.name, "payments")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const rows = await prisma.payment.findMany({
      include: {
        user: true,
        paymentOrder: { include: { passCategory: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    const header = ["OrderCode", "PaymentID", "SynapseID", "Pass", "AmountINR", "Method", "Status", "Sandbox", "CreatedAt"];
    const lines = [
      header.join(","),
      ...rows.map((p) =>
        [
          p.paymentOrder.orderCode,
          p.razorpayPaymentId || "",
          p.user.synapseId,
          p.paymentOrder.passCategory.name,
          Math.round(p.amountPaise / 100),
          p.method || "",
          p.status,
          p.paymentOrder.isSandbox ? "YES" : "NO",
          p.createdAt.toISOString(),
        ]
          .map(csvCell)
          .join(",")
      ),
    ];
    return new NextResponse(lines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="synapse27-payments.csv"',
      },
    });
  }

  return NextResponse.json({ error: "Invalid export type." }, { status: 400 });
}
