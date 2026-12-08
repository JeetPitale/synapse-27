import { NextResponse } from "next/server";
import { PaymentStatus, RegistrationStatus, RoleName } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canAccessAdminSection, getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !canAccessAdminSection(user.role.name, "overview")) {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const canFinance = canAccessAdminSection(user.role.name, "payments");
  const canEvents = canAccessAdminSection(user.role.name, "events");
  const canContent = canAccessAdminSection(user.role.name, "artists");

  const [
    totalUsers,
    totalRegistrations,
    confirmedRegistrations,
    totalTickets,
    totalCheckIns,
    verifiedPaymentsCount,
    pendingPaymentsCount,
    sponsorshipEnquiriesCount,
    contactEnquiriesCount,
    events,
    artists,
    passCategories,
    sponsors,
    committees,
    teamProfiles,
    announcements,
    faqs,
    galleryAssets,
    config,
    recentRegistrations,
    recentPayments,
    sponsorshipEnquiries,
    contactEnquiries,
    auditLogs,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.eventRegistration.count(),
    prisma.eventRegistration.count({ where: { status: RegistrationStatus.CONFIRMED } }),
    prisma.ticket.count(),
    prisma.checkIn.count(),
    prisma.payment.count({ where: { status: PaymentStatus.CAPTURED } }),
    prisma.paymentOrder.count({ where: { status: PaymentStatus.CREATED } }),
    prisma.sponsorshipEnquiry.count(),
    prisma.contactEnquiry.count(),
    prisma.event.findMany({
      include: {
        category: true,
        schedules: true,
        _count: { select: { registrations: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.artist.findMany({ orderBy: { nightNumber: "asc" } }),
    prisma.passCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.sponsor.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.committee.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.teamProfile.findMany({
      include: { committee: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.announcement.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.galleryAsset.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.festivalConfiguration.findUnique({ where: { id: "primary" } }),
    canEvents
      ? prisma.eventRegistration.findMany({
          take: 40,
          orderBy: { createdAt: "desc" },
          include: {
            event: { select: { title: true, slug: true } },
            user: {
              select: {
                synapseId: true,
                email: true,
                profile: { select: { fullName: true, college: true } },
              },
            },
            team: { select: { name: true, inviteCode: true } },
          },
        })
      : Promise.resolve([]),
    canFinance
      ? prisma.payment.findMany({
          take: 40,
          orderBy: { createdAt: "desc" },
          include: {
            user: { select: { synapseId: true, email: true } },
            paymentOrder: {
              select: {
                orderCode: true,
                isSandbox: true,
                passCategory: { select: { name: true } },
              },
            },
          },
        })
      : Promise.resolve([]),
    canFinance || canContent
      ? prisma.sponsorshipEnquiry.findMany({ orderBy: { createdAt: "desc" }, take: 30 })
      : Promise.resolve([]),
    canContent || user.role.name === RoleName.SUPER_ADMIN
      ? prisma.contactEnquiry.findMany({ orderBy: { createdAt: "desc" }, take: 30 })
      : Promise.resolve([]),
    user.role.name === RoleName.SUPER_ADMIN
      ? prisma.auditLog.findMany({
          take: 40,
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { email: true, synapseId: true } } },
        })
      : Promise.resolve([]),
  ]);

  const capturedRevenuePaise = canFinance
    ? (
        await prisma.payment.aggregate({
          where: { status: PaymentStatus.CAPTURED },
          _sum: { amountPaise: true },
        })
      )._sum.amountPaise || 0
    : null;

  const totalCapacity = events.reduce((acc, ev) => acc + ev.maxParticipants, 0);

  return NextResponse.json({
    role: user.role.name,
    stats: {
      totalUsers,
      totalRegistrations,
      confirmedRegistrations,
      totalTickets,
      totalCheckIns,
      verifiedPaymentsCount,
      pendingPaymentsCount,
      sponsorshipEnquiriesCount,
      contactEnquiriesCount,
      totalCapacity,
      capturedRevenueInr:
        capturedRevenuePaise !== null ? Math.round(capturedRevenuePaise / 100) : null,
    },
    events,
    categories: await prisma.eventCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    artists,
    passCategories: canFinance || user.role.name === RoleName.SUPER_ADMIN ? passCategories : [],
    sponsors,
    committees,
    teamProfiles,
    announcements,
    faqs,
    galleryAssets,
    config,
    recentRegistrations,
    recentPayments,
    sponsorshipEnquiries,
    contactEnquiries,
    auditLogs,
  });
}
