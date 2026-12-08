import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ParticipantPortalClient } from "@/components/portal/ParticipantPortalClient";

export const metadata = {
  title: "My Voyage — Participant Portal",
};

export const dynamic = "force-dynamic";

export default async function PortalPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth/login");
  }

  const [registrations, tickets, payments, bookmarks, announcements] =
    await Promise.all([
      prisma.eventRegistration.findMany({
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
              members: {
                include: { user: { include: { profile: true } } },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.ticket.findMany({
        where: { userId: user.id },
        include: { passCategory: true },
        orderBy: { issuedAt: "desc" },
      }),
      prisma.payment.findMany({
        where: { userId: user.id },
        include: {
          paymentOrder: { include: { passCategory: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.eventBookmark.findMany({
        where: { userId: user.id },
        include: {
          event: {
            include: { schedules: { orderBy: { startTime: "asc" } } },
          },
        },
      }),
      prisma.announcement.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: "desc" },
        take: 5,
      }),
    ]);

  const initial = {
    user: {
      id: user.id,
      email: user.email,
      synapseId: user.synapseId,
      emailVerified: user.emailVerified,
      role: user.role.name,
      profile: user.profile,
    },
    registrations: registrations.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
      event: {
        ...r.event,
        schedules: r.event.schedules.map((s) => ({
          ...s,
          startTime: s.startTime.toISOString(),
        })),
      },
    })),
    tickets: tickets.map((t) => ({
      ...t,
      issuedAt: t.issuedAt.toISOString(),
    })),
    payments: payments.map((p) => ({
      ...p,
      createdAt: p.createdAt.toISOString(),
    })),
    bookmarks: bookmarks.map((b) => ({
      event: {
        ...b.event,
        schedules: b.event.schedules.map((s) => ({
          ...s,
          startTime: s.startTime.toISOString(),
        })),
      },
    })),
    announcements: announcements.map((a) => ({
      ...a,
      publishedAt: a.publishedAt.toISOString(),
    })),
  };

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ParticipantPortalClient initial={initial} />
      </div>
    </div>
  );
}
