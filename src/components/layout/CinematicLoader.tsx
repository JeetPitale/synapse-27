"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function CinematicLoader() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(() => pathname === "/");
  const [progress, setProgress] = useState(18);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      const raf = requestAnimationFrame(() => setVisible(false));
      return () => cancelAnimationFrame(raf);
    }

    const mountAt = Date.now();
    let closed = false;
    const timers: Array<ReturnType<typeof setTimeout>> = [];

    const finishLoader = () => {
      if (closed) return;
      closed = true;
      setProgress(100);
      const elapsed = Date.now() - mountAt;
      const waitMs = Math.max(0, 1150 - elapsed);
      timers.push(
        setTimeout(() => {
          setFading(true);
          timers.push(setTimeout(() => setVisible(false), 500));
        }, waitMs)
      );
    };

    let stage = 18;
    const bump = (next: number) => {
      stage = Math.max(stage, next);
      setProgress(stage);
    };

    // Track real hero backdrop image + fonts + document readiness
    const heroImg = new Image();
    heroImg.src = "/images/hero-galleon-fallback.jpg";
    const imgPromise = heroImg.complete
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          heroImg.onload = () => resolve();
          heroImg.onerror = () => resolve();
        });

    const fontsPromise =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.then(() => undefined).catch(() => undefined)
        : Promise.resolve();

    const docPromise =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            window.addEventListener("load", () => resolve(), { once: true });
          });

    timers.push(setTimeout(() => bump(48), 220));
    fontsPromise.then(() => bump(72));
    imgPromise.then(() => bump(88));

    Promise.all([fontsPromise, imgPromise, docPromise]).then(() => {
      finishLoader();
    });

    // Safety cap so slow networks never block access
    timers.push(setTimeout(finishLoader, 2400));

    return () => {
      closed = true;
      timers.forEach((t) => clearTimeout(t));
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#080F16] px-6 transition-opacity duration-500 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Atmospheric Ocean Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(198,161,91,0.16),rgba(16,35,45,0.5)_45%,#080F16_82%)]"
      />

      {/* Rotating Antique Compass SVG */}
      <div className="relative mb-7 flex h-28 w-28 items-center justify-center">
        <svg
          viewBox="0 0 120 120"
          className="animate-compass h-28 w-28 text-[#C6A15B] drop-shadow-[0_0_18px_rgba(198,161,91,0.35)]"
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="54"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.75"
          />
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            opacity="0.5"
          />
          <polygon
            points="60,10 67,52 110,60 67,68 60,110 53,68 10,60 53,52"
            fill="rgba(198,161,91,0.18)"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <polygon points="60,16 64,56 60,60 56,56" fill="#C6A15B" />
          <polygon points="60,104 64,64 60,60 56,64" fill="#742B2B" />
          <circle cx="60" cy="60" r="5" fill="#F3E9D2" stroke="#8B6239" strokeWidth="2" />
        </svg>
      </div>

      <p className="font-heading relative z-10 text-center text-[11px] uppercase tracking-[0.32em] text-[#C6A15B] sm:text-xs">
        Dhirubhai Ambani University (DA-IICT)
      </p>
      <h2 className="font-display relative z-10 mt-2 text-center text-3xl tracking-[0.14em] text-[#F3E9D2] sm:text-4xl">
        SYNAPSE ’27
      </h2>
      <p className="font-decorative relative z-10 mt-1 text-base text-[#A89B85]">
        Pirates of the Caribbean
      </p>

      {/* Gold loading progress bar */}
      <div className="relative z-10 mt-7 w-64 max-w-full overflow-hidden rounded-full border border-[#8B6239]/60 bg-[#10232D] p-0.5">
        <div
          className="h-1.5 rounded-full bg-gradient-to-r from-[#8B6239] via-[#C6A15B] to-[#F3E9D2] transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="relative z-10 mt-3 text-xs uppercase tracking-[0.22em] text-[#A89B85]">
        Preparing for the Voyage…
      </p>

      {/* Subtle Ocean Waves Silhouette */}
      <svg
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-45"
      >
        <path
          d="M0,96 C240,144 480,48 720,96 C960,144 1200,48 1440,96 L1440,160 L0,160 Z"
          fill="#10232D"
        />
        <path
          d="M0,120 C300,72 600,152 900,112 C1140,80 1320,128 1440,112 L1440,160 L0,160 Z"
          fill="#0c1c26"
        />
      </svg>
    </div>
  );
}
