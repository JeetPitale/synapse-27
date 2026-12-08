import { prisma } from "./prisma";

export async function getFestivalConfig() {
  const existing = await prisma.festivalConfiguration.findUnique({
    where: { id: "primary" },
  });
  if (existing) return existing;

  return {
    id: "primary",
    festivalName: "Synapse ’27",
    themeTitle: "Pirates of the Caribbean",
    tagline: "Beyond the Horizon. Beyond the Ordinary.",
    universityName: "Dhirubhai Ambani University (DA-IICT)",
    locationLabel: "Gandhinagar, Gujarat, India",
    proposedDatesLabel: "4–7 March 2027",
    startDateIso: "2027-03-04T09:00:00+05:30",
    endDateIso: "2027-03-07T23:30:00+05:30",
    durationLabel: "Four days",
    legacyYears: 21,
    historicalFootfall: "50,000+",
    eventsCountLabel: "30+",
    historicalReach: "1M+",
    instagramUrl: "https://www.instagram.com/synapsedaiict/",
    youtubeUrl: "https://www.youtube.com/@SynapseDAIICT",
    sponsorshipEmail: "jeetpitale.synapse@gmail.com",
    supportEmail: "jeetpitale.synapse@gmail.com",
    passesPubliclyEnabled: false,
    pronitesNotice:
      "Artist lineups will be announced soon upon official organising committee confirmation.",
  };
}
