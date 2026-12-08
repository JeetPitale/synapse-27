import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const staticRoutes = [
    "",
    "/about",
    "/events",
    "/pronites",
    "/schedule",
    "/passes",
    "/sponsors",
    "/gallery",
    "/team",
    "/contact",
    "/auth/login",
    "/auth/register",
    "/legal/privacy",
    "/legal/terms",
    "/legal/refund-cancellation",
  ].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const events = await prisma.event.findMany({
    where: { isArchived: false },
    select: { slug: true, updatedAt: true },
  });

  const eventRoutes = events.map((ev) => ({
    url: `${baseUrl}/events/${ev.slug}`,
    lastModified: ev.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...eventRoutes];
}
