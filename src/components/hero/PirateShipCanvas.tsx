"use client";

import React, { useRef } from "react";

const EMBER_PARTICLES = Array.from({ length: 18 }, (_, i) => {
  const s1 = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
  const s2 = Math.sin(i * 78.233 + 4.56) * 43758.5453;
  const s3 = Math.sin(i * 45.164 + 7.89) * 43758.5453;
  return {
    id: i,
    left: `${Math.round((s1 - Math.floor(s1)) * 92 + 4)}%`,
    top: `${Math.round((s2 - Math.floor(s2)) * 78 + 10)}%`,
    delay: `${((s3 - Math.floor(s3)) * 4).toFixed(2)}s`,
    size: i % 3 === 0 ? "h-1.5 w-1.5" : "h-1 w-1",
  };
});

export function PirateShipCanvas() {
  const layerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!layerRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    layerRef.current.style.transform = `translate3d(${(-nx * 18).toFixed(1)}px, ${(-ny * 12).toFixed(1)}px, 0) scale(1.06)`;
  };

  const handleMouseLeave = () => {
    if (!layerRef.current) return;
    layerRef.current.style.transform = "translate3d(0px, 0px, 0) scale(1.04)";
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="absolute inset-0 overflow-hidden bg-[#080F16]"
      aria-hidden="true"
    >
      {/* Parallax Galleon Artwork Backdrop */}
      <div
        ref={layerRef}
        className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{ transform: "translate3d(0px, 0px, 0) scale(1.04)" }}
      >
        <img
          src="/images/hero-galleon-fallback.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-90"
        />
      </div>

      {/* Subtle Warm Lantern & Moonlit Mist Glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_68%_42%,rgba(198,161,91,0.14),transparent_52%)]" />

      {/* Lightweight Floating Golden Embers */}
      <div className="pointer-events-none absolute inset-0">
        {EMBER_PARTICLES.map((p) => (
          <span
            key={p.id}
            style={{ left: p.left, top: p.top, animationDelay: p.delay }}
            className={`animate-bob absolute ${p.size} rounded-full bg-[#C6A15B]/60 blur-[0.5px]`}
          />
        ))}
      </div>

      {/* Atmospheric Twilight & Readability Vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080F16]/90 via-[#080F16]/52 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080F16] via-transparent to-[#080F16]/60" />
    </div>
  );
}
