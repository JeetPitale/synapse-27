"use client";

import React, { useMemo, useState } from "react";
import { Anchor, Mail } from "lucide-react";

interface Member {
  id: string;
  name: string;
  designation: string;
  photoUrl: string | null;
  publicEmail: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  consentGiven: boolean;
  isDemoData: boolean;
  committee: {
    id: string;
    slug: string;
    name: string;
  };
}

export function TeamGridClient({
  committees,
  members,
}: {
  committees: Array<{ id: string; slug: string; name: string }>;
  members: Member[];
}) {
  const [activeCommittee, setActiveCommittee] = useState("all");

  const filtered = useMemo(
    () =>
      activeCommittee === "all"
        ? members
        : members.filter((m) => m.committee.slug === activeCommittee),
    [members, activeCommittee]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveCommittee("all")}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider ${
            activeCommittee === "all"
              ? "bg-[#C6A15B] text-[#080F16]"
              : "border border-[#8B6239]/50 text-[#F3E9D2]"
          }`}
        >
          All Committees
        </button>
        {committees.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setActiveCommittee(c.slug)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wider ${
              activeCommittee === c.slug
                ? "bg-[#C6A15B] text-[#080F16]"
                : "border border-[#8B6239]/50 text-[#F3E9D2]"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((m) => (
          <article
            key={m.id}
            className="flex flex-col justify-between rounded-2xl border border-[#C6A15B]/45 bg-gradient-to-b from-[#10232D] to-[#080F16] p-6 shadow-xl"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="rounded bg-[#30241C] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C6A15B]">
                  {m.committee.name}
                </span>
                {m.isDemoData && (
                  <span className="text-[10px] uppercase tracking-wider text-[#A89B85]">
                    Demo Role
                  </span>
                )}
              </div>

              <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-2 border-[#C6A15B]/70 bg-[#080F16]">
                {m.photoUrl ? (
                  <img
                    src={m.photoUrl}
                    alt={m.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Anchor className="h-9 w-9 text-[#C6A15B]/70" />
                )}
              </div>

              <h2 className="font-heading text-center text-lg font-bold text-[#F3E9D2]">
                {m.name}
              </h2>
              <p className="mt-1 text-center text-xs text-[#C6A15B]">
                {m.designation}
              </p>
            </div>

            {m.consentGiven && m.publicEmail && (
              <div className="mt-5 border-t border-[#8B6239]/35 pt-3 text-center">
                <a
                  href={`mailto:${m.publicEmail}`}
                  className="inline-flex items-center gap-1.5 text-xs text-[#D8C6A3] hover:text-[#C6A15B]"
                >
                  <Mail className="h-3.5 w-3.5 text-[#C6A15B]" />
                  {m.publicEmail}
                </a>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
