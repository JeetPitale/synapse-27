"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";

interface Props {
  targetIso: string;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  begun: boolean;
}

function calcRemaining(targetIso: string): TimeParts {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, begun: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, begun: false };
}

const emptySubscribe = () => () => {};

export function CompassCountdown({ targetIso }: Props) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [time, setTime] = useState<TimeParts>(() => calcRemaining(targetIso));

  useEffect(() => {
    const raf = requestAnimationFrame(() => setTime(calcRemaining(targetIso)));
    const timer = setInterval(() => {
      setTime(calcRemaining(targetIso));
    }, 1000);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(timer);
    };
  }, [targetIso]);

  if (mounted && time.begun) {
    return (
      <div className="inline-flex flex-wrap items-center gap-4 rounded-xl border border-[#C6A15B]/70 bg-[#10232D]/90 px-6 py-4 shadow-2xl">
        <Compass className="h-7 w-7 text-[#C6A15B]" />
        <div>
          <p className="font-display text-lg tracking-wider text-[#F3E9D2]">
            The Voyage Has Begun
          </p>
          <p className="text-xs text-[#A89B85]">
            Live across Dhirubhai Ambani University (DA-IICT), Gandhinagar
          </p>
        </div>
        <Link
          href="/schedule"
          className="btn-crimson rounded px-4 py-2 text-xs font-semibold uppercase tracking-wider"
        >
          View Live Schedule
        </Link>
      </div>
    );
  }

  const units = [
    { label: "Days", value: mounted ? time.days : "--" },
    { label: "Hours", value: mounted ? time.hours : "--" },
    { label: "Minutes", value: mounted ? time.minutes : "--" },
    { label: "Seconds", value: mounted ? time.seconds : "--" },
  ];

  return (
    <div
      aria-label="Festival countdown timer"
      className="flex w-full max-w-md flex-col gap-2.5 rounded-xl border border-[#8B6239]/70 bg-[#0c1a24]/85 p-3 shadow-[0_12px_36px_rgba(0,0,0,0.65)] backdrop-blur-md sm:inline-flex sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:gap-4 sm:px-5 sm:py-3.5"
    >
      <div className="flex items-center gap-2 border-b border-[#8B6239]/40 pb-2 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
        <Compass className="animate-compass h-4 w-4 shrink-0 text-[#C6A15B] sm:h-5 sm:w-5" />
        <span className="font-heading text-[11px] uppercase tracking-[0.2em] text-[#C6A15B]">
          Set Sail In
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 sm:flex sm:items-center sm:gap-3">
        {units.map((u) => (
          <div
            key={u.label}
            className="flex min-w-0 flex-col items-center rounded border border-[#C6A15B]/30 bg-gradient-to-b from-[#162b38] to-[#0b161f] px-1.5 py-1.5 sm:min-w-[56px] sm:px-2.5"
          >
            <span className="font-display text-base font-bold text-[#F3E9D2] tabular-nums sm:text-2xl">
              {typeof u.value === "number"
                ? String(u.value).padStart(2, "0")
                : u.value}
            </span>
            <span className="text-[9px] uppercase tracking-[0.12em] text-[#A89B85] sm:text-[10px] sm:tracking-[0.18em]">
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
