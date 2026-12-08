"use client";

import React, { useState } from "react";
import { Play, X } from "lucide-react";
import { YouTubeIcon } from "@/components/ui/BrandIcons";

export function AftermovieModalButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-galleon inline-flex items-center gap-2 rounded px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em]"
      >
        <Play className="h-4 w-4 text-[#C6A15B]" />
        Watch Aftermovie
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="aftermovie-title"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#080F16]/85 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-2xl rounded-2xl border border-[#C6A15B]/70 bg-[#10232D] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#8B6239]/40 pb-3">
              <div>
                <h3
                  id="aftermovie-title"
                  className="font-display text-lg tracking-wider text-[#F3E9D2]"
                >
                  Synapse Official Aftermovies
                </h3>
                <p className="text-xs text-[#A89B85]">
                  Dhirubhai Ambani University (DA-IICT) — Official YouTube Channel
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close aftermovie dialog"
                className="rounded border border-[#8B6239]/50 p-1.5 text-[#A89B85] hover:text-[#F3E9D2]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-[#8B6239]/60 bg-[#080F16]">
              <div className="relative aspect-video w-full">
                <img
                  src="/images/hero-galleon-fallback.jpg"
                  alt="Synapse DA-IICT Official Channel Preview"
                  className="h-full w-full object-cover opacity-55"
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                  <YouTubeIcon className="h-14 w-14 text-[#C6A15B]" />
                  <p className="font-heading mt-3 text-lg text-[#F3E9D2]">
                    Relive 21 Years of Synapse Legacy
                  </p>
                  <p className="mt-1 max-w-md text-xs text-[#A89B85]">
                    Watch previous edition aftermovies, concert highlights, and campus
                    stories directly on the official @SynapseDAIICT YouTube channel.
                  </p>
                  <a
                    href="https://www.youtube.com/@SynapseDAIICT"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-crimson mt-5 inline-flex items-center gap-2 rounded px-5 py-2.5 text-xs font-semibold uppercase tracking-wider"
                  >
                    <YouTubeIcon className="h-4 w-4" />
                    Open @SynapseDAIICT on YouTube
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
