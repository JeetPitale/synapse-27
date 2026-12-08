import { NextRequest, NextResponse } from "next/server";
import { RegistrationType, RoleName, SponsorTier, GalleryMediaType, EnquiryStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { canAccessAdminSection, getCurrentUser } from "@/lib/auth";
import { sanitizeText } from "@/lib/security";

function sanitizeSafeUrl(raw: unknown): string | null {
  if (!raw) return null;
  const s = String(raw).trim();
  if (!s) return null;
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const parsed = new URL(s);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { resource, action, data } = body as {
    resource: string;
    action: "create" | "update" | "delete";
    data: Record<string, unknown>;
  };

  try {
    if (resource === "event") {
      if (!canAccessAdminSection(user.role.name, "events")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "create") {
        const slug = String(data.title || "")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") + `-${Date.now().toString().slice(-4)}`;
        const created = await prisma.event.create({
          data: {
            slug,
            title: sanitizeText(String(data.title || "Untitled Event")),
            subtitle: data.subtitle ? sanitizeText(String(data.subtitle)) : null,
            shortDescription: sanitizeText(String(data.shortDescription || "")),
            fullDescription: sanitizeText(String(data.fullDescription || "")),
            rules: sanitizeText(String(data.rules || "")),
            eligibility: sanitizeText(String(data.eligibility || "Open to college students")),
            categoryId: String(data.categoryId),
            participationType: (data.participationType as RegistrationType) || RegistrationType.INDIVIDUAL,
            minTeamSize: Number(data.minTeamSize || 1),
            maxTeamSize: Number(data.maxTeamSize || 1),
            registrationFeeInr: Number(data.registrationFeeInr || 0),
            maxParticipants: Number(data.maxParticipants || 100),
            registrationOpen: Boolean(data.registrationOpen ?? true),
            registrationDeadline: new Date(String(data.registrationDeadline || "2027-03-03T23:59:59+05:30")),
            venue: sanitizeText(String(data.venue || "DA-IICT Campus")),
            prizeSummary: data.prizeSummary ? sanitizeText(String(data.prizeSummary)) : null,
            coordinatorName: sanitizeText(String(data.coordinatorName || "Organising Committee")),
            coordinatorContact: sanitizeText(String(data.coordinatorContact || "jeetpitale.synapse@gmail.com")),
            isDemoData: Boolean(data.isDemoData ?? false),
            rulebookUrl: `/api/events/${slug}/rulebook`,
          },
        });
        await prisma.auditLog.create({
          data: { actorId: user.id, action: "ADMIN_EVENT_CREATED", entityType: "Event", entityId: created.id },
        });
        return NextResponse.json({ item: created });
      }
      if (action === "update" && data.id) {
        const updated = await prisma.event.update({
          where: { id: String(data.id) },
          data: {
            ...(data.title !== undefined ? { title: sanitizeText(String(data.title)) } : {}),
            ...(data.registrationOpen !== undefined ? { registrationOpen: Boolean(data.registrationOpen) } : {}),
            ...(data.maxParticipants !== undefined ? { maxParticipants: Number(data.maxParticipants) } : {}),
            ...(data.isArchived !== undefined ? { isArchived: Boolean(data.isArchived) } : {}),
            ...(data.venue !== undefined ? { venue: sanitizeText(String(data.venue)) } : {}),
          },
        });
        await prisma.auditLog.create({
          data: { actorId: user.id, action: "ADMIN_EVENT_UPDATED", entityType: "Event", entityId: updated.id },
        });
        return NextResponse.json({ item: updated });
      }
    }

    if (resource === "artist") {
      if (!canAccessAdminSection(user.role.name, "artists")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const updated = await prisma.artist.update({
        where: { id: String(data.id) },
        data: {
          stageName: data.stageName !== undefined ? sanitizeText(String(data.stageName)) : undefined,
          isRevealed: data.isRevealed !== undefined ? Boolean(data.isRevealed) : undefined,
          genre: data.genre !== undefined ? sanitizeText(String(data.genre)) : undefined,
          bio: data.bio !== undefined ? sanitizeText(String(data.bio)) : undefined,
          imageUrl: data.imageUrl !== undefined ? String(data.imageUrl) : undefined,
          passCtaEnabled: data.passCtaEnabled !== undefined ? Boolean(data.passCtaEnabled) : undefined,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: user.id, action: "ADMIN_ARTIST_UPDATED", entityType: "Artist", entityId: updated.id },
      });
      return NextResponse.json({ item: updated });
    }

    if (resource === "pass") {
      if (!canAccessAdminSection(user.role.name, "passes")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const updated = await prisma.passCategory.update({
        where: { id: String(data.id) },
        data: {
          priceInr: data.priceInr !== undefined ? Number(data.priceInr) : undefined,
          totalQuota: data.totalQuota !== undefined ? Number(data.totalQuota) : undefined,
          isApproved: data.isApproved !== undefined ? Boolean(data.isApproved) : undefined,
          isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: user.id, action: "ADMIN_PASS_UPDATED", entityType: "PassCategory", entityId: updated.id },
      });
      return NextResponse.json({ item: updated });
    }

    if (resource === "sponsor") {
      if (!canAccessAdminSection(user.role.name, "sponsors")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "create") {
        const created = await prisma.sponsor.create({
          data: {
            name: sanitizeText(String(data.name)),
            tier: (data.tier as SponsorTier) || SponsorTier.ASSOCIATE,
            websiteUrl: sanitizeSafeUrl(data.websiteUrl),
            logoUrl: sanitizeSafeUrl(data.logoUrl),
            description: data.description ? sanitizeText(String(data.description)) : null,
            isApproved: Boolean(data.isApproved ?? true),
          },
        });
        await prisma.auditLog.create({
          data: { actorId: user.id, action: "ADMIN_SPONSOR_CREATED", entityType: "Sponsor", entityId: created.id },
        });
        return NextResponse.json({ item: created });
      }
      if (action === "delete" && data.id) {
        await prisma.sponsor.delete({ where: { id: String(data.id) } });
        return NextResponse.json({ ok: true });
      }
    }

    if (resource === "announcement") {
      if (!canAccessAdminSection(user.role.name, "announcements")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "create") {
        const created = await prisma.announcement.create({
          data: {
            title: sanitizeText(String(data.title)),
            body: sanitizeText(String(data.body)),
            priority: String(data.priority || "NORMAL"),
            isPublished: true,
          },
        });
        return NextResponse.json({ item: created });
      }
      if (action === "delete" && data.id) {
        await prisma.announcement.delete({ where: { id: String(data.id) } });
        return NextResponse.json({ ok: true });
      }
    }

    if (resource === "faq") {
      if (!canAccessAdminSection(user.role.name, "faqs")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "create") {
        const created = await prisma.faqItem.create({
          data: {
            question: sanitizeText(String(data.question)),
            answer: sanitizeText(String(data.answer)),
            category: sanitizeText(String(data.category || "General")),
          },
        });
        return NextResponse.json({ item: created });
      }
      if (action === "delete" && data.id) {
        await prisma.faqItem.delete({ where: { id: String(data.id) } });
        return NextResponse.json({ ok: true });
      }
    }

    if (resource === "gallery") {
      if (!canAccessAdminSection(user.role.name, "gallery")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "create") {
        const safeUrl = sanitizeSafeUrl(data.url);
        if (!safeUrl) {
          return NextResponse.json({ error: "Invalid media URL." }, { status: 400 });
        }
        const created = await prisma.galleryAsset.create({
          data: {
            title: sanitizeText(String(data.title)),
            category: sanitizeText(String(data.category || "Cultural Events")),
            mediaType: (data.mediaType as GalleryMediaType) || GalleryMediaType.IMAGE,
            url: safeUrl,
            caption: data.caption ? sanitizeText(String(data.caption)) : null,
            editionYear: sanitizeText(String(data.editionYear || "2027")),
            isDemoData: Boolean(data.isDemoData ?? false),
          },
        });
        return NextResponse.json({ item: created });
      }
      if (action === "delete" && data.id) {
        await prisma.galleryAsset.delete({ where: { id: String(data.id) } });
        return NextResponse.json({ ok: true });
      }
    }

    if (resource === "teamProfile") {
      if (!canAccessAdminSection(user.role.name, "team")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      if (action === "create") {
        const created = await prisma.teamProfile.create({
          data: {
            name: sanitizeText(String(data.name)),
            designation: sanitizeText(String(data.designation)),
            committeeId: String(data.committeeId),
            publicEmail: data.publicEmail ? sanitizeText(String(data.publicEmail)) : null,
            consentGiven: Boolean(data.consentGiven ?? false),
            isDemoData: Boolean(data.isDemoData ?? false),
          },
        });
        return NextResponse.json({ item: created });
      }
      if (action === "delete" && data.id) {
        await prisma.teamProfile.delete({ where: { id: String(data.id) } });
        return NextResponse.json({ ok: true });
      }
    }

    if (resource === "config") {
      if (
        user.role.name !== RoleName.SUPER_ADMIN &&
        user.role.name !== RoleName.CONTENT_MANAGER
      ) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const updated = await prisma.festivalConfiguration.update({
        where: { id: "primary" },
        data: {
          proposedDatesLabel:
            data.proposedDatesLabel !== undefined
              ? sanitizeText(String(data.proposedDatesLabel))
              : undefined,
          tagline: data.tagline !== undefined ? sanitizeText(String(data.tagline)) : undefined,
          passesPubliclyEnabled:
            data.passesPubliclyEnabled !== undefined
              ? Boolean(data.passesPubliclyEnabled)
              : undefined,
          pronitesNotice:
            data.pronitesNotice !== undefined
              ? sanitizeText(String(data.pronitesNotice))
              : undefined,
        },
      });
      await prisma.auditLog.create({
        data: { actorId: user.id, action: "ADMIN_CONFIG_UPDATED", entityType: "FestivalConfiguration", entityId: "primary" },
      });
      return NextResponse.json({ item: updated });
    }

    if (resource === "enquiryStatus" && data.id) {
      if (!canAccessAdminSection(user.role.name, "enquiries")) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const allowedStatuses = new Set<string>(Object.values(EnquiryStatus));
      if (!allowedStatuses.has(String(data.status))) {
        return NextResponse.json({ error: "Invalid enquiry status." }, { status: 400 });
      }
      if (data.kind === "sponsor") {
        const updated = await prisma.sponsorshipEnquiry.update({
          where: { id: String(data.id) },
          data: { status: data.status as EnquiryStatus },
        });
        return NextResponse.json({ item: updated });
      }
      const updated = await prisma.contactEnquiry.update({
        where: { id: String(data.id) },
        data: { status: data.status as EnquiryStatus },
      });
      return NextResponse.json({ item: updated });
    }

    return NextResponse.json({ error: "Unsupported management action." }, { status: 400 });
  } catch (err) {
    console.error("Admin manage error:", err);
    return NextResponse.json({ error: "Admin action failed." }, { status: 500 });
  }
}
