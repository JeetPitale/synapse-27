"use client";

import React, { useMemo, useState } from "react";
import { Play, X } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/BrandIcons";

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  mediaType: string;
  url: string;
  thumbnailUrl: string | null;
  caption: string | null;
  editionYear: string;
  isDemoData: boolean;
}

export function GalleryMasonryClient({ assets }: { assets: GalleryItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(assets.map((a) => a.category)));
    return ["All", ...cats];
  }, [assets]);

  const filtered = useMemo(
    () =>
      selectedCategory === "All"
        ? assets
        : assets.filter((a) => a.category === selectedCategory),
    [assets, selectedCategory]
  );

  return (
    <div className="space-y-8">
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
              selectedCategory === cat
                ? "bg-[#C6A15B] text-[#080F16]"
                : "border border-[#8B6239]/50 text-[#F3E9D2] hover:border-[#C6A15B]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Masonry Grid */}
      <div className="columns-1 gap-6 space-y-6 sm:columns-2 lg:columns-3">
        {filtered.map((item) => {
          const thumb =
            item.mediaType === "YOUTUBE"
              ? item.thumbnailUrl || "/images/hero-galleon-fallback.jpg"
              : item.url;
          return (
            <article
              key={item.id}
              className="break-inside-avoid overflow-hidden rounded-xl border border-[#8B6239]/60 bg-[#10232D] shadow-xl"
            >
              <button
                type="button"
                onClick={() => setLightbox(item)}
                className="group relative block w-full text-left"
              >
                <img
                  src={thumb}
                  alt={item.title}
                  loading="lazy"
                  className="w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                {item.mediaType === "YOUTUBE" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#080F16]/45">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#C6A15B] bg-[#742B2B] text-[#F3E9D2] shadow-lg">
                      <Play className="ml-0.5 h-6 w-6" />
                    </span>
                  </span>
                )}
              </button>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-wider text-[#C6A15B]">
                  <span>{item.category}</span>
                  <span>
                    {item.editionYear}
                    {item.isDemoData ? " • Demo" : ""}
                  </span>
                </div>
                <h2 className="font-heading mt-1 text-base font-bold text-[#F3E9D2]">
                  {item.title}
                </h2>
                {item.caption && (
                  <p className="mt-1 text-xs text-[#A89B85]">{item.caption}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#080F16]/90 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-4xl rounded-2xl border border-[#C6A15B]/70 bg-[#10232D] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg text-[#F3E9D2]">
                  {lightbox.title}
                </h3>
                <p className="text-xs text-[#C6A15B]">
                  {lightbox.category} • {lightbox.editionYear}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Close lightbox"
                className="rounded border border-[#8B6239]/60 p-1.5 text-[#A89B85] hover:text-[#F3E9D2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {lightbox.mediaType === "YOUTUBE" ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-[#8B6239]/50 bg-[#080F16] p-10 text-center">
                <YouTubeIcon className="h-12 w-12 text-[#C6A15B]" />
                <p className="mt-3 text-sm text-[#D8C6A3]">
                  Open official Synapse DA-IICT YouTube channel to watch festival
                  aftermovies and highlights.
                </p>
                <a
                  href={lightbox.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-crimson mt-4 inline-flex items-center gap-2 rounded px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
                >
                  <YouTubeIcon className="h-4 w-4" />
                  Watch on YouTube
                </a>
              </div>
            ) : (
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="max-h-[70vh] w-full rounded-xl object-contain"
              />
            )}

            {lightbox.caption && (
              <p className="mt-3 text-sm text-[#A89B85]">{lightbox.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
