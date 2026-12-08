import React from "react";
import { Crown, Download, Mail, Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getFestivalConfig } from "@/lib/config";
import { SponsorshipEnquiryForm } from "@/components/sponsors/SponsorshipEnquiryForm";

export const metadata = {
  title: "Sponsors — The Royal Alliance",
  description:
    "Partner with Synapse ’27 at Dhirubhai Ambani University (DA-IICT), Gandhinagar.",
};

export const dynamic = "force-dynamic";

export default async function SponsorsPage() {
  const [sponsors, cfg] = await Promise.all([
    prisma.sponsor.findMany({
      where: { isApproved: true },
      orderBy: { sortOrder: "asc" },
    }),
    getFestivalConfig(),
  ]);

  const tiers = [
    { key: "TITLE", title: "Title Sponsor" },
    { key: "CO_TITLE", title: "Co-Title Sponsor" },
    { key: "PLATINUM", title: "Platinum Partners" },
    { key: "ASSOCIATE", title: "Associate Sponsors" },
    { key: "PARTNER", title: "Approved Partners" },
  ];

  return (
    <div className="min-h-screen bg-[#080F16] pt-28 pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-[#C6A15B]">
            Sponsors — The Royal Alliance
          </span>
          <h1 className="font-display mt-2 text-3xl tracking-[0.08em] text-[#F3E9D2] sm:text-5xl">
            Partner With Synapse ’27
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#A89B85]">
            Sponsor logos are always displayed in their official colours without
            distressed filters or recolouring. Only committee-approved partnerships appear
            publicly below.
          </p>
        </div>

        {/* Approved Sponsors by Tier */}
        <div className="mt-12 space-y-8">
          {sponsors.length > 0 ? (
            tiers.map((tier) => {
              const items = sponsors.filter((s) => s.tier === tier.key);
              if (items.length === 0) return null;
              return (
                <section key={tier.key} className="space-y-4">
                  <h2 className="font-heading text-sm font-bold uppercase tracking-[0.24em] text-[#C6A15B]">
                    {tier.title}
                  </h2>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((sp) => (
                      <a
                        key={sp.id}
                        href={sp.websiteUrl || "#"}
                        target={sp.websiteUrl ? "_blank" : undefined}
                        rel={sp.websiteUrl ? "noopener noreferrer" : undefined}
                        className="flex flex-col items-center justify-center rounded-xl border border-[#C6A15B]/50 bg-[#FFFFFF] p-6 text-center text-[#080F16] shadow-lg transition hover:scale-[1.01]"
                      >
                        {sp.logoUrl ? (
                          <img
                            src={sp.logoUrl}
                            alt={sp.name}
                            className="max-h-16 w-auto object-contain"
                          />
                        ) : (
                          <span className="font-heading text-xl font-bold">
                            {sp.name}
                          </span>
                        )}
                        {sp.description && (
                          <p className="mt-3 text-xs text-[#30241C]">
                            {sp.description}
                          </p>
                        )}
                      </a>
                    ))}
                  </div>
                </section>
              );
            })
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                "Title Sponsor",
                "Co-Title Sponsor",
                "Platinum Partner",
                "Associate Sponsor",
              ].map((t) => (
                <div
                  key={t}
                  className="rounded-xl border border-dashed border-[#8B6239]/70 bg-[#10232D]/50 p-6 text-center"
                >
                  <Crown className="mx-auto h-7 w-7 text-[#C6A15B]" />
                  <h2 className="font-heading mt-3 text-sm font-bold uppercase tracking-wider text-[#F3E9D2]">
                    {t}
                  </h2>
                  <p className="mt-1 text-xs text-[#A89B85]">
                    Confirmed announcements pending committee sign-off
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Become a Sponsor + Enquiry Form */}
        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-2xl border border-[#8B6239]/60 bg-[#10232D]/70 p-8 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C6A15B]/50 bg-[#30241C] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#C6A15B]">
              <Sparkles className="h-3.5 w-3.5" />
              Become a Sponsor
            </span>
            <h2 className="font-display text-2xl text-[#F3E9D2] sm:text-3xl">
              Reach 50,000+ Historical Footfall &amp; 1M+ Digital Impressions
            </h2>
            <p className="text-sm leading-relaxed text-[#A89B85]">
              Engage with top engineering, design, and cultural talent from across
              Gujarat and India at Dhirubhai Ambani University (DA-IICT), Gandhinagar.
            </p>

            <ul className="space-y-2.5 text-sm text-[#D8C6A3]">
              <li>• Prime stage, amphitheatre, and campus-wide branding</li>
              <li>• On-ground product activations, booths, and competition naming</li>
              <li>• Digital visibility across registration portals &amp; social channels</li>
              <li>• Direct youth recruitment &amp; hackathon problem statements</li>
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="/api/sponsors/deck"
                className="btn-galleon inline-flex items-center gap-2 rounded px-4 py-2.5 text-xs font-semibold uppercase tracking-wider"
              >
                <Download className="h-4 w-4 text-[#C6A15B]" />
                Download Overview Deck
              </a>
              <a
                href={`mailto:${cfg.sponsorshipEmail}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#C6A15B] hover:underline"
              >
                <Mail className="h-4 w-4" />
                {cfg.sponsorshipEmail}
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <SponsorshipEnquiryForm />
          </div>
        </div>
      </div>
    </div>
  );
}
