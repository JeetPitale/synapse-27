import React from "react";
import { prisma } from "@/lib/prisma";
import { GalleryMasonryClient } from "@/components/gallery/GalleryMasonryClient";

export const metadata = {
  title: "Gallery — The Captain’s Memories",
  description:
    "Explore the visual journal, concept artwork, and official aftermovies of Synapse at DA-IICT.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const assets = await prisma.galleryAsset.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Gallery — The Captain’s Memories
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Chronicles &amp; Visual Archives
          </h1>
          <p className="mt-3 text-sm text-[#A89B85]">
            A curated journal of festival moments, visual concepts, and official
            aftermovie links. Photographs uploaded by the Organising Committee appear
            here automatically.
          </p>
        </div>

        <GalleryMasonryClient assets={assets} />
      </div>
    </div>
  );
}
