import { NextResponse } from "next/server";
import { getFestivalConfig } from "@/lib/config";

export async function GET() {
  const cfg = await getFestivalConfig();
  const content = [
    "==================================================================",
    "SYNAPSE ’27 — PIRATES OF THE CARIBBEAN",
    "THE ROYAL ALLIANCE — OFFICIAL SPONSORSHIP OVERVIEW",
    "==================================================================",
    "",
    `University: ${cfg.universityName}`,
    `Location: ${cfg.locationLabel}`,
    `Proposed Dates: ${cfg.proposedDatesLabel} (${cfg.durationLabel})`,
    "",
    "--- HISTORICAL LEGACY & REACH ---",
    `- ${cfg.legacyYears} Years of Cultural & Technical Legacy`,
    `- ${cfg.historicalFootfall} Reported Historical Festival Footfall`,
    `- ${cfg.eventsCountLabel} Events Across 5 Thematic Islands`,
    `- ${cfg.historicalReach} Reported Social Media Reach`,
    "",
    "--- SPONSORSHIP TIERS AVAILABLE ---",
    "1. Title Sponsor (Primary festival naming & homepage anchor)",
    "2. Co-Title Sponsor (Dedicated stage & homepage co-branding)",
    "3. Platinum Partner (Island & flagship competition naming)",
    "4. Associate Sponsor & Approved Custom Partner Categories",
    "",
    "--- BRANDING & ON-GROUND ENGAGEMENT ---",
    "- Prime stage, main gate, and campus digital screen placements",
    "- Custom brand activation zones and sampling booths",
    "- Direct engagement with engineering, design, and youth audiences",
    "- Brand integrity guarantee: Sponsor logos are never altered or recoloured",
    "",
    "Note: Commercial terms and partnership deliverables are shared",
    "directly during official committee discussions.",
    "",
    `Contact Sponsorship Team: ${cfg.sponsorshipEmail}`,
    `Instagram: ${cfg.instagramUrl}`,
    `YouTube: ${cfg.youtubeUrl}`,
    "==================================================================",
  ].join("\n");

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="synapse27-sponsorship-overview.txt"',
    },
  });
}
