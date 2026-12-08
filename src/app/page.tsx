import React from "react";
import { prisma } from "@/lib/prisma";
import { getFestivalConfig } from "@/lib/config";
import { HomepageChapters } from "@/components/home/HomepageChapters";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [config, categories, events, artists, sponsors] = await Promise.all([
    getFestivalConfig(),
    prisma.eventCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.event.findMany({
      where: { isArchived: false },
      include: {
        category: true,
        schedules: { orderBy: { startTime: "asc" } },
        _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
      },
      orderBy: [{ isFeatured: "desc" }, { title: "asc" }],
    }),
    prisma.artist.findMany({ orderBy: { nightNumber: "asc" } }),
    prisma.sponsor.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Festival",
    name: "Synapse ’27 — Pirates of the Caribbean",
    description:
      "Annual Techno-Cultural Festival of Dhirubhai Ambani University (DA-IICT), Gandhinagar, Gujarat, India.",
    startDate: config.startDateIso,
    endDate: config.endDateIso,
    location: {
      "@type": "Place",
      name: config.universityName,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Gandhinagar",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomepageChapters
        config={config}
        categories={categories}
        events={events}
        artists={artists}
        sponsors={sponsors}
      />
    </>
  );
}
