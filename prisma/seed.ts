import {
  PrismaClient,
  RoleName,
  RegistrationType,
  GalleryMediaType,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { ORIGINAL_SYNAPSE_EVENTS } from "../src/data/events-catalog";

const prisma = new PrismaClient();

async function main() {
  console.log("⚓ Seeding Synapse '27 database...");

  // 1. Roles
  const roleDefs: Array<{
    name: RoleName;
    label: string;
    description: string;
    permissions: string[];
  }> = [
    {
      name: RoleName.PARTICIPANT,
      label: "Crew Voyager (Participant)",
      description: "Standard participant portal, event registration, and boarding pass access.",
      permissions: ["portal:read", "events:register", "teams:manage", "passes:purchase"],
    },
    {
      name: RoleName.CHECKIN_VOLUNTEER,
      label: "Harbour Watch (Check-in Volunteer)",
      description: "Authorised QR pass scanning and gate check-in validation.",
      permissions: ["checkin:scan", "checkin:read"],
    },
    {
      name: RoleName.CONTENT_MANAGER,
      label: "Chronicler (Content Manager)",
      description: "Manage artists, sponsors, team profiles, gallery, announcements, FAQs, and site configuration.",
      permissions: ["admin:read", "content:write", "artists:write", "sponsors:write"],
    },
    {
      name: RoleName.FINANCE_TEAM,
      label: "Quartermaster (Finance Team)",
      description: "Manage pass categories, payment reconciliation, financial exports, and sponsor enquiries.",
      permissions: ["admin:read", "payments:read", "payments:reconcile", "passes:write", "exports:csv"],
    },
    {
      name: RoleName.EVENT_COORDINATOR,
      label: "Navigator (Event Coordinator)",
      description: "Manage events, schedules, participant limits, registrations, and teams.",
      permissions: ["admin:read", "events:write", "schedule:write", "registrations:write", "exports:csv"],
    },
    {
      name: RoleName.SUPER_ADMIN,
      label: "Admiral (Super Admin)",
      description: "Full administrative access across all modules, RBAC, and audit logs.",
      permissions: ["*"],
    },
  ];

  const rolesMap = new Map<RoleName, string>();
  for (const r of roleDefs) {
    const upserted = await prisma.role.upsert({
      where: { name: r.name },
      update: {
        label: r.label,
        description: r.description,
        permissions: r.permissions,
      },
      create: {
        name: r.name,
        label: r.label,
        description: r.description,
        permissions: r.permissions,
      },
    });
    rolesMap.set(r.name, upserted.id);
  }

  // 2. Festival Configuration
  await prisma.festivalConfiguration.upsert({
    where: { id: "primary" },
    update: {},
    create: {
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
    },
  });

  // 3. Demo Users (passwords read from SEED_DEMO_PASSWORD or local dev fallback)
  const demoPassword = process.env.SEED_DEMO_PASSWORD || "ChangeMeInDev27!";
  const demoUsers = [
    {
      email: "admin@synapse.daiict.ac.in",
      password: demoPassword,
      synapseId: "SYN27-ADMR01",
      role: RoleName.SUPER_ADMIN,
      fullName: "Demo Super Admin",
      college: "Dhirubhai Ambani University (DA-IICT)",
      course: "B.Tech ICT",
      yearOfStudy: "4th Year",
      city: "Gandhinagar",
    },
    {
      email: "events@synapse.daiict.ac.in",
      password: demoPassword,
      synapseId: "SYN27-NAVG02",
      role: RoleName.EVENT_COORDINATOR,
      fullName: "Demo Event Coordinator",
      college: "Dhirubhai Ambani University (DA-IICT)",
      course: "B.Tech ICT",
      yearOfStudy: "3rd Year",
      city: "Gandhinagar",
    },
    {
      email: "finance@synapse.daiict.ac.in",
      password: demoPassword,
      synapseId: "SYN27-FINC03",
      role: RoleName.FINANCE_TEAM,
      fullName: "Demo Finance Lead",
      college: "Dhirubhai Ambani University (DA-IICT)",
      course: "M.Sc IT",
      yearOfStudy: "2nd Year",
      city: "Gandhinagar",
    },
    {
      email: "content@synapse.daiict.ac.in",
      password: demoPassword,
      synapseId: "SYN27-CONT04",
      role: RoleName.CONTENT_MANAGER,
      fullName: "Demo Content Manager",
      college: "Dhirubhai Ambani University (DA-IICT)",
      course: "B.Des",
      yearOfStudy: "3rd Year",
      city: "Ahmedabad",
    },
    {
      email: "checkin@synapse.daiict.ac.in",
      password: demoPassword,
      synapseId: "SYN27-GATE05",
      role: RoleName.CHECKIN_VOLUNTEER,
      fullName: "Demo Check-In Volunteer",
      college: "Dhirubhai Ambani University (DA-IICT)",
      course: "B.Tech MnC",
      yearOfStudy: "2nd Year",
      city: "Gandhinagar",
    },
    {
      email: "sailor@daiict.ac.in",
      password: demoPassword,
      synapseId: "SYN27-VOYG06",
      role: RoleName.PARTICIPANT,
      fullName: "Demo Voyager Participant",
      college: "Dhirubhai Ambani University (DA-IICT)",
      course: "B.Tech ICT",
      yearOfStudy: "2nd Year",
      city: "Surat",
    },
  ];

  for (const u of demoUsers) {
    const hash = await bcrypt.hash(u.password, 10);
    const roleId = rolesMap.get(u.role)!;
    await prisma.user.upsert({
      where: { email: u.email },
      update: {
        roleId,
        emailVerified: true,
        emailVerifiedAt: new Date(),
      },
      create: {
        email: u.email,
        passwordHash: hash,
        synapseId: u.synapseId,
        emailVerified: true,
        emailVerifiedAt: new Date(),
        roleId,
        profile: {
          create: {
            fullName: u.fullName,
            mobile: "+91 90000 00000",
            college: u.college,
            course: u.course,
            yearOfStudy: u.yearOfStudy,
            city: u.city,
          },
        },
      },
    });
  }

  // 4. Event Categories (5 Treasure Islands)
  const categoriesData = [
    {
      slug: "cultural-island",
      name: "Cultural",
      islandName: "Cultural Island",
      description:
        "Grand stage showcases of choreography, classical & western vocals, runway couture, dramatics, and the twilight Prom Night.",
      landmark: "Siren’s Cove Amphitheatre",
      mapX: 28,
      mapY: 31,
      sortOrder: 1,
    },
    {
      slug: "technology-island",
      name: "Technology",
      islandName: "Technology Island",
      description:
        "24-hour flagship hackathons, algorithmic duels, cybersecurity treasure hunts, and autonomous engineering trials.",
      landmark: "Cartographer’s Citadel",
      mapX: 72,
      mapY: 29,
      sortOrder: 2,
    },
    {
      slug: "creative-island",
      name: "Creative",
      islandName: "Creative Island",
      description:
        "Visual storytelling through campus photography walks, fine-art installations, ship-crest design, and cinematography.",
      landmark: "Artisan’s Atoll",
      mapX: 44,
      mapY: 25,
      sortOrder: 3,
    },
    {
      slug: "literary-island",
      name: "Literary",
      islandName: "Literary Island",
      description:
        "Parliamentary debates, trivia expeditions, slam poetry, maritime storytelling, and twilight open-mic gatherings.",
      landmark: "Crescent Scroll Isle",
      mapX: 48,
      mapY: 54,
      sortOrder: 4,
    },
    {
      slug: "entertainment-island",
      name: "Entertainment",
      islandName: "Entertainment Island",
      description:
        "Stand-up comedy nights, acoustic campfires, treasure hunts across DA-IICT campus, and carnival boardwalk games.",
      landmark: "Smuggler’s Lagoon",
      mapX: 76,
      mapY: 72,
      sortOrder: 5,
    },
  ];

  const categoryMap = new Map<string, string>();
  for (const cat of categoriesData) {
    const upserted = await prisma.eventCategory.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
    categoryMap.set(cat.slug, upserted.id);
  }

  // 5. Demo Events & Schedules (Clearly labelled as demonstration data)
  const demoEvents = [
    {
      slug: "footloose-fleet-dance-clash",
      title: "Footloose Fleet (Group Dance)",
      subtitle: "High-tide choreography battle on the main deck",
      categorySlug: "cultural-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 4,
      maxTeamSize: 16,
      registrationFeeInr: 0,
      maxParticipants: 25,
      venue: "Open Air Theatre (OAT), DA-IICT",
      dayNumber: 1,
      startIso: "2027-03-04T17:30:00+05:30",
      endIso: "2027-03-04T20:30:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "Synchronised crew choreography showdown spanning street, contemporary, hip-hop, and fusion styles.",
      fullDescription:
        "[DEMO EVENT DATA] Teams of 4 to 16 dancers take the Open Air Theatre stage for an electrifying thematic or freestyle performance. Evaluation covers choreography, stage utilisation, musicality, and costume storytelling.",
      rules:
        "1. Time limit: 6–8 minutes including stage setup.\n2. Pre-recorded audio tracks must be submitted 48 hours prior in MP3 format.\n3. No pyrotechnics, water, or stage-damaging props permitted.\n4. Valid university ID mandatory for all crew members.",
      eligibility: "Open to bonafide college students across India.",
      coordinatorName: "Cultural Desk (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: true,
    },
    {
      slug: "rhapsody-of-the-seven-seas",
      title: "Rhapsody of the Seven Seas (Battle of Bands)",
      subtitle: "Live acoustic & electric maritime rock showdown",
      categorySlug: "cultural-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 3,
      maxTeamSize: 8,
      registrationFeeInr: 0,
      maxParticipants: 20,
      venue: "SAC Courtyard Stage, DA-IICT",
      dayNumber: 2,
      startIso: "2027-03-05T16:00:00+05:30",
      endIso: "2027-03-05T19:00:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "College bands compete live with original compositions and reimagined classics.",
      fullDescription:
        "[DEMO EVENT DATA] Full backline amplification and drum kit provided. Bands perform one original or arranged set before a panel of independent musicians.",
      rules:
        "1. 15 minutes total stage time including soundcheck.\n2. Standard 5-piece drum kit and 2 guitar amps provided; bring personal instruments.\n3. Backing tracks are not permitted.",
      eligibility: "Open to collegiate and independent youth bands.",
      coordinatorName: "Music Club Lead (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: true,
    },
    {
      slug: "corsair-couture-fashion-walk",
      title: "Corsair Couture (Fashion Runway)",
      subtitle: "Thematic high-fashion showcase inspired by maritime folklore",
      categorySlug: "cultural-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 6,
      maxTeamSize: 14,
      registrationFeeInr: 0,
      maxParticipants: 18,
      venue: "Main Lawn Runway, DA-IICT",
      dayNumber: 3,
      startIso: "2027-03-06T18:00:00+05:30",
      endIso: "2027-03-06T20:00:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "Avant-garde runway storytelling blending historical silhouettes and contemporary couture.",
      fullDescription:
        "[DEMO EVENT DATA] Design crews present curated thematic sequences with live narration, lighting cues, and original styling.",
      rules:
        "1. Runway slot: 8–10 minutes.\n2. Garments must be safe for outdoor stage ramps.\n3. Cue sheets required before technical rehearsal.",
      eligibility: "Open to college fashion societies.",
      coordinatorName: "Runway Coordinator (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "the-captains-masquerade-prom",
      title: "The Captain’s Masquerade (Prom Night)",
      subtitle: "Lantern-lit evening of ballroom waltz & acoustic melodies",
      categorySlug: "cultural-island",
      participationType: RegistrationType.BOTH,
      minTeamSize: 1,
      maxTeamSize: 2,
      registrationFeeInr: 0,
      maxParticipants: 200,
      venue: "Heritage Courtyard, DA-IICT",
      dayNumber: 4,
      startIso: "2027-03-07T18:30:00+05:30",
      endIso: "2027-03-07T20:30:00+05:30",
      prizeSummary: "Best Dressed Pair & Crown Honours (Demo)",
      shortDescription:
        "An atmospheric evening under warm lanterns with live jazz, ballroom steps, and masquerade masks.",
      fullDescription:
        "[DEMO EVENT DATA] Enter solo or with a partner in formal maritime or vintage masquerade attire for Synapse's traditional closing evening social.",
      rules:
        "1. Formal or thematic attire required.\n2. Valid Synapse ID and entry pass verification at gate.",
      eligibility: "Registered festival participants.",
      coordinatorName: "Cultural Committee (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "black-pearl-hackathon",
      title: "Hack the Horizon (24-Hr Hackathon)",
      subtitle: "Build resilient software & AI solutions under storm conditions",
      categorySlug: "technology-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 2,
      maxTeamSize: 4,
      registrationFeeInr: 0,
      maxParticipants: 60,
      venue: "CEP Labs & Lecture Theatre 1, DA-IICT",
      dayNumber: 1,
      startIso: "2027-03-04T11:00:00+05:30",
      endIso: "2027-03-05T11:00:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "24-hour product engineering sprint across AI systems, FinTech, Web3 security, and climate resilience.",
      fullDescription:
        "[DEMO EVENT DATA] Teams ship working prototypes from scratch within 24 hours, mentored by alumni engineers and evaluated on technical depth, UX craft, and real-world impact.",
      rules:
        "1. Teams of 2–4 members; all code must be written during the 24-hour window.\n2. Open-source libraries allowed with attribution.\n3. Final pitch: 5 minutes demo + 3 minutes Q&A.",
      eligibility: "Undergraduate and postgraduate students across disciplines.",
      coordinatorName: "Tech Convener (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: true,
    },
    {
      slug: "kraken-code-duel",
      title: "Kraken’s Gauntlet (Competitive Coding)",
      subtitle: "Algorithmic sprint through uncharted complexity",
      categorySlug: "technology-island",
      participationType: RegistrationType.INDIVIDUAL,
      minTeamSize: 1,
      maxTeamSize: 1,
      registrationFeeInr: 0,
      maxParticipants: 180,
      venue: "Lab Building 101–104, DA-IICT",
      dayNumber: 2,
      startIso: "2027-03-05T10:30:00+05:30",
      endIso: "2027-03-05T13:30:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "ICPC-style individual algorithmic battle testing graphs, dynamic programming, and speed.",
      fullDescription:
        "[DEMO EVENT DATA] Two-round algorithmic challenge: online qualifier followed by an on-campus 3-hour finale in DA-IICT compute labs.",
      rules:
        "1. Individual participation only.\n2. Languages supported: C++, Python, Java, Rust.\n3. Zero tolerance for plagiarism or external AI assistance.",
      eligibility: "All college students with valid ID.",
      coordinatorName: "Programming Club (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: true,
    },
    {
      slug: "cipher-sea-ctf",
      title: "Cipher of the Deep (Capture The Flag)",
      subtitle: "Cybersecurity, cryptography & binary treasure hunt",
      categorySlug: "technology-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 1,
      maxTeamSize: 3,
      registrationFeeInr: 0,
      maxParticipants: 80,
      venue: "CEP Seminar Hall, DA-IICT",
      dayNumber: 3,
      startIso: "2027-03-06T10:00:00+05:30",
      endIso: "2027-03-06T16:00:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "Jeopardy-style CTF covering reverse engineering, web exploitation, forensics, and cryptography.",
      fullDescription:
        "[DEMO EVENT DATA] Crack nautical ciphers, trace packet logs, and recover hidden flags across progressive challenge tiers.",
      rules:
        "1. Do not attack event scoring infrastructure.\n2. Teams up to 3 participants.\n3. Dynamic scoring rewards early solves.",
      eligibility: "Open to students and security enthusiasts.",
      coordinatorName: "Infosec Cell (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "chronicle-lens-photowalk",
      title: "Spyglass Chronicles (Campus Photography)",
      subtitle: "Capture the light, shadows, and spirit of Synapse ’27",
      categorySlug: "creative-island",
      participationType: RegistrationType.INDIVIDUAL,
      minTeamSize: 1,
      maxTeamSize: 1,
      registrationFeeInr: 0,
      maxParticipants: 120,
      venue: "DA-IICT Campus Grounds (Reporting: Fountain Plaza)",
      dayNumber: 1,
      startIso: "2027-03-04T14:00:00+05:30",
      endIso: "2027-03-04T17:30:00+05:30",
      prizeSummary: "Demo Placeholder — Exhibition & Awards To Be Confirmed",
      shortDescription:
        "On-spot thematic photography expedition around campus architecture and festival moments.",
      fullDescription:
        "[DEMO EVENT DATA] Photographers receive three surprise prompts at kickoff and submit unmanipulated RAW+JPEG frames for exhibition judging.",
      rules:
        "1. DSLR, mirrorless, or smartphone permitted.\n2. EXIF metadata must be intact.\n3. Minor colour grading allowed; generative AI edits prohibited.",
      eligibility: "Open to all registered visitors.",
      coordinatorName: "Photography Club (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "cartographers-canvas-art",
      title: "Cartographer’s Canvas (Fine Art & Mapmaking)",
      subtitle: "Live illustration, charcoal sketching, and parchment art",
      categorySlug: "creative-island",
      participationType: RegistrationType.INDIVIDUAL,
      minTeamSize: 1,
      maxTeamSize: 1,
      registrationFeeInr: 0,
      maxParticipants: 90,
      venue: "Studio Pavilion, DA-IICT",
      dayNumber: 2,
      startIso: "2027-03-05T11:00:00+05:30",
      endIso: "2027-03-05T14:00:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "Create original hand-drawn maritime illustrations or mixed-media pieces in 3 hours.",
      fullDescription:
        "[DEMO EVENT DATA] Heavyweight paper and basic dry media supplied; bring specialised brushes or inks if desired.",
      rules:
        "1. 3-hour studio duration.\n2. No pre-drawn stencils or tracing prints.",
      eligibility: "Open to all college students.",
      coordinatorName: "Fine Arts Collective (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "admiralty-parliamentary-debate",
      title: "The Admiralty Court (Parliamentary Debate)",
      subtitle: "Sharp rhetoric, policy clashes, and maritime jurisprudence",
      categorySlug: "literary-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 2,
      maxTeamSize: 2,
      registrationFeeInr: 0,
      maxParticipants: 40,
      venue: "Lecture Theatre 2, DA-IICT",
      dayNumber: 2,
      startIso: "2027-03-05T10:00:00+05:30",
      endIso: "2027-03-05T16:30:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "British Parliamentary debate tournament across prelims, semis, and grand finale.",
      fullDescription:
        "[DEMO EVENT DATA] 2-member teams debate contemporary ethics, technology governance, and global policy across 4 preliminary rounds.",
      rules:
        "1. Standard BP format (7-minute speeches).\n2. 15 minutes prep time after motion release; no internet access during prep.",
      eligibility: "Collegiate debaters (cross-college teams permitted).",
      coordinatorName: "Debating Society (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: true,
    },
    {
      slug: "compass-trivia-quiz",
      title: "The Navigator’s Quiz (General & Pop Culture)",
      subtitle: "Fast-paced buzzer expedition across history, science & lore",
      categorySlug: "literary-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 1,
      maxTeamSize: 3,
      registrationFeeInr: 0,
      maxParticipants: 75,
      venue: "Mini Auditorium, DA-IICT",
      dayNumber: 3,
      startIso: "2027-03-06T11:00:00+05:30",
      endIso: "2027-03-06T14:30:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "Written prelims followed by an interactive audio-visual stage final.",
      fullDescription:
        "[DEMO EVENT DATA] Top 8 teams from written prelims advance to high-stakes infinite bounce and pounce rounds.",
      rules:
        "1. Teams of up to 3 members.\n2. Mobile devices strictly stowed during rounds.",
      eligibility: "Open to all students.",
      coordinatorName: "Quiz Club (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "sea-shanty-open-mic",
      title: "Lantern & Verse (Poetry, Storytelling & Open Mic)",
      subtitle: "Twilight spoken word beneath campus banyans",
      categorySlug: "literary-island",
      participationType: RegistrationType.INDIVIDUAL,
      minTeamSize: 1,
      maxTeamSize: 1,
      registrationFeeInr: 0,
      maxParticipants: 60,
      venue: "Banyan Amphitheatre, DA-IICT",
      dayNumber: 4,
      startIso: "2027-03-07T15:30:00+05:30",
      endIso: "2027-03-07T18:00:00+05:30",
      prizeSummary: "Demo Placeholder — Literary Honours",
      shortDescription:
        "Original poetry, short tales, and acoustic spoken-word pieces in English, Hindi, or Gujarati.",
      fullDescription:
        "[DEMO EVENT DATA] A warm acoustic space for storytellers and poets to perform original 4-minute pieces.",
      rules:
        "1. Strictly original works; 4 minutes max per performer.\n2. Respectful content guidelines apply.",
      eligibility: "Open to all participants.",
      coordinatorName: "Literary Circle (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
    {
      slug: "grand-island-treasure-hunt",
      title: "The Cursed Compass (Campus Treasure Hunt)",
      subtitle: "Decode ciphers, follow beacons, and unlock the final chest",
      categorySlug: "entertainment-island",
      participationType: RegistrationType.TEAM,
      minTeamSize: 3,
      maxTeamSize: 5,
      registrationFeeInr: 0,
      maxParticipants: 60,
      venue: "Entire DA-IICT Campus (Start: Clock Tower)",
      dayNumber: 1,
      startIso: "2027-03-04T14:30:00+05:30",
      endIso: "2027-03-04T17:30:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "High-energy campus-wide cryptic puzzle chase racing against rival pirate crews.",
      fullDescription:
        "[DEMO EVENT DATA] Teams solve physical riddles, Morse signals, and map coordinates across campus landmarks to reach the hidden chest first.",
      rules:
        "1. Teams of 3–5 must stay together at checkpoints.\n2. No tampering with clues left for other crews.",
      eligibility: "All festival attendees.",
      coordinatorName: "Informals Crew (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: true,
    },
    {
      slug: "tavern-standup-showcase",
      title: "The Tavern Laughs (Stand-Up Comedy Competition)",
      subtitle: "Witty observations, crowd work, and comic timing",
      categorySlug: "entertainment-island",
      participationType: RegistrationType.INDIVIDUAL,
      minTeamSize: 1,
      maxTeamSize: 1,
      registrationFeeInr: 0,
      maxParticipants: 40,
      venue: "Lecture Theatre 1, DA-IICT",
      dayNumber: 3,
      startIso: "2027-03-06T15:00:00+05:30",
      endIso: "2027-03-06T17:30:00+05:30",
      prizeSummary: "Demo Placeholder — Official Prize Pool To Be Confirmed",
      shortDescription:
        "Aspiring student comics take the mic for 5 minutes of original observational humour.",
      fullDescription:
        "[DEMO EVENT DATA] Original stand-up sets judged on writing originality, delivery, and audience engagement.",
      rules:
        "1. 5-minute set limit.\n2. Clean, non-offensive campus-appropriate comedy required.",
      eligibility: "Open to college students.",
      coordinatorName: "Informals Crew (Demo)",
      coordinatorContact: "jeetpitale.synapse@gmail.com",
      isFeatured: false,
    },
  ];

  for (const ev of demoEvents) {
    const categoryId = categoryMap.get(ev.categorySlug)!;
    const createdEvent = await prisma.event.upsert({
      where: { slug: ev.slug },
      update: {
        title: ev.title,
        subtitle: ev.subtitle,
        shortDescription: ev.shortDescription,
        fullDescription: ev.fullDescription,
        rules: ev.rules,
        eligibility: ev.eligibility,
        categoryId,
        participationType: ev.participationType,
        minTeamSize: ev.minTeamSize,
        maxTeamSize: ev.maxTeamSize,
        registrationFeeInr: ev.registrationFeeInr,
        maxParticipants: ev.maxParticipants,
        venue: ev.venue,
        prizeSummary: ev.prizeSummary,
        coordinatorName: ev.coordinatorName,
        coordinatorContact: ev.coordinatorContact,
        isFeatured: ev.isFeatured,
        isDemoData: true,
        registrationDeadline: new Date("2027-03-03T23:59:59+05:30"),
      },
      create: {
        slug: ev.slug,
        title: ev.title,
        subtitle: ev.subtitle,
        shortDescription: ev.shortDescription,
        fullDescription: ev.fullDescription,
        rules: ev.rules,
        eligibility: ev.eligibility,
        categoryId,
        participationType: ev.participationType,
        minTeamSize: ev.minTeamSize,
        maxTeamSize: ev.maxTeamSize,
        registrationFeeInr: ev.registrationFeeInr,
        maxParticipants: ev.maxParticipants,
        venue: ev.venue,
        prizeSummary: ev.prizeSummary,
        coordinatorName: ev.coordinatorName,
        coordinatorContact: ev.coordinatorContact,
        isFeatured: ev.isFeatured,
        isDemoData: true,
        registrationDeadline: new Date("2027-03-03T23:59:59+05:30"),
        rulebookUrl: `/api/events/${ev.slug}/rulebook`,
      },
    });

    const existingSchedules = await prisma.eventSchedule.count({
      where: { eventId: createdEvent.id },
    });
    if (existingSchedules === 0) {
      await prisma.eventSchedule.create({
        data: {
          eventId: createdEvent.id,
          dayNumber: ev.dayNumber,
          roundTitle: "Main Showcase / Finals (Demo)",
          startTime: new Date(ev.startIso),
          endTime: new Date(ev.endIso),
          venue: ev.venue,
          status: "Tentative (Demo)",
        },
      });
    }
  }

  // 5b. Original Synapse Event Catalog (28 Official Events)
  for (const ev of ORIGINAL_SYNAPSE_EVENTS) {
    const categoryId = categoryMap.get(ev.categorySlug)!;
    const createdEvent = await prisma.event.upsert({
      where: { slug: ev.slug },
      update: {
        title: ev.title,
        subtitle: ev.eventGroup,
        shortDescription: ev.shortDescription,
        fullDescription: ev.fullDescription,
        rules: ev.rules,
        eligibility: ev.eligibility,
        categoryId,
        participationType: ev.participationType,
        minTeamSize: ev.minTeamSize,
        maxTeamSize: ev.maxTeamSize,
        registrationFeeInr: 0,
        maxParticipants: ev.maxParticipants,
        venue: ev.venue,
        prizeSummary: "Official Prize Pool To Be Announced",
        coordinatorName: `${ev.eventGroup} Desk`,
        coordinatorContact: "jeetpitale.synapse@gmail.com",
        isFeatured: ev.isFeatured,
        isDemoData: false,
        registrationDeadline: new Date("2027-03-03T23:59:59+05:30"),
      },
      create: {
        slug: ev.slug,
        title: ev.title,
        subtitle: ev.eventGroup,
        shortDescription: ev.shortDescription,
        fullDescription: ev.fullDescription,
        rules: ev.rules,
        eligibility: ev.eligibility,
        categoryId,
        participationType: ev.participationType,
        minTeamSize: ev.minTeamSize,
        maxTeamSize: ev.maxTeamSize,
        registrationFeeInr: 0,
        maxParticipants: ev.maxParticipants,
        venue: ev.venue,
        prizeSummary: "Official Prize Pool To Be Announced",
        coordinatorName: `${ev.eventGroup} Desk`,
        coordinatorContact: "jeetpitale.synapse@gmail.com",
        isFeatured: ev.isFeatured,
        isDemoData: false,
        registrationDeadline: new Date("2027-03-03T23:59:59+05:30"),
        rulebookUrl: `/api/events/${ev.slug}/rulebook`,
      },
    });

    const existingSchedules = await prisma.eventSchedule.count({
      where: { eventId: createdEvent.id },
    });
    if (existingSchedules === 0) {
      await prisma.eventSchedule.create({
        data: {
          eventId: createdEvent.id,
          dayNumber: ev.dayNumber,
          roundTitle: `${ev.eventGroup} — Main Round`,
          startTime: new Date(ev.startIso),
          endTime: new Date(ev.endIso),
          venue: ev.venue,
          status: "Tentative — Synapse ’27",
        },
      });
    }
  }

  // 6. Pronites — The Captain's Nights (Unrevealed placeholders by default!)
  const nights = [
    {
      nightNumber: 1,
      nightDateLabel: "4 March 2027",
      stageName: "Opening Voyage — Night 01",
      performanceTime: "8:30 PM – 10:45 PM IST",
    },
    {
      nightNumber: 2,
      nightDateLabel: "5 March 2027",
      stageName: "High Tide — Night 02",
      performanceTime: "8:30 PM – 11:00 PM IST",
    },
    {
      nightNumber: 3,
      nightDateLabel: "6 March 2027",
      stageName: "Storm’s Crescendo — Night 03",
      performanceTime: "8:30 PM – 11:00 PM IST",
    },
    {
      nightNumber: 4,
      nightDateLabel: "7 March 2027",
      stageName: "Grand Finale — Night 04",
      performanceTime: "8:30 PM – 11:30 PM IST",
    },
  ];
  for (const n of nights) {
    await prisma.artist.upsert({
      where: { nightNumber: n.nightNumber },
      update: {},
      create: {
        nightNumber: n.nightNumber,
        nightDateLabel: n.nightDateLabel,
        stageName: n.stageName,
        isRevealed: false,
        performanceTime: n.performanceTime,
        venue: "Open Air Amphitheatre, DA-IICT",
        passCtaEnabled: false,
      },
    });
  }

  // 7. Pass Categories (Default unapproved per prompt policy; Admin can approve & set pricing)
  const passes = [
    {
      slug: "general-pass",
      name: "General Boarding Pass",
      subtitle: "Standard Deck Access",
      description:
        "General festival entry pass. Pricing, tier benefits, and release dates will be published once approved by the Organising Committee.",
      benefits: [
        "Daytime campus & island event access (as per committee policy)",
        "Unique QR-coded digital boarding certificate",
      ],
      priceInr: 0,
      validDays: "4–7 March 2027",
      isApproved: false,
      isActive: false,
      sortOrder: 1,
    },
    {
      slug: "day-wise-pass",
      name: "Day-Wise Voyage Pass",
      subtitle: "Single-Day Harbour Entry",
      description:
        "Single-day access option for visiting crews. Benefits and tariff pending Organising Committee approval.",
      benefits: [
        "Full-day campus access for selected festival date",
        "QR gate verification at Main Harbour Gate",
      ],
      priceInr: 0,
      validDays: "Select 1 Day (4–7 March 2027)",
      isApproved: false,
      isActive: false,
      sortOrder: 2,
    },
    {
      slug: "festival-pass",
      name: "All-Voyage Festival Pass",
      subtitle: "Four-Day Expedition Access",
      description:
        "Comprehensive 4-day pass covering daytime competitions and evening celebrations once approved by the committee.",
      benefits: [
        "All 4 days festival entry (4–7 March 2027)",
        "Priority check-in lane with digital wax-seal QR pass",
      ],
      priceInr: 0,
      validDays: "All 4 Days (4–7 March 2027)",
      isApproved: false,
      isActive: false,
      sortOrder: 3,
    },
    {
      slug: "vip-pass",
      name: "Captain’s VIP Pass",
      subtitle: "Quarterdeck Priority Access",
      description:
        "Premium hospitality tier pending Organising Committee approval and pricing confirmation.",
      benefits: [
        "Priority enclosure access (subject to approved committee rules)",
        "Dedicated VIP concierge check-in",
      ],
      priceInr: 0,
      validDays: "All 4 Days (4–7 March 2027)",
      isApproved: false,
      isActive: false,
      sortOrder: 4,
    },
  ];
  for (const p of passes) {
    await prisma.passCategory.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  // 8. Committees & Demo Team Profiles (Zero personal phone numbers without consent)
  const committeesData = [
    { slug: "core-committee", name: "Core Committee", sortOrder: 1 },
    { slug: "sponsorship-team", name: "Sponsorship Team", sortOrder: 2 },
    { slug: "design-team", name: "Design Team", sortOrder: 3 },
    { slug: "technical-team", name: "Technical Team", sortOrder: 4 },
    { slug: "event-management-team", name: "Event Management Team", sortOrder: 5 },
    { slug: "public-relations-team", name: "Public Relations Team", sortOrder: 6 },
    { slug: "hospitality-team", name: "Hospitality Team", sortOrder: 7 },
  ];

  const committeeMap = new Map<string, string>();
  for (const c of committeesData) {
    const upserted = await prisma.committee.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder },
      create: c,
    });
    committeeMap.set(c.slug, upserted.id);
  }

  const existingProfiles = await prisma.teamProfile.count();
  if (existingProfiles === 0) {
    await prisma.teamProfile.createMany({
      data: [
        {
          name: "Festival Convener (Demo)",
          designation: "Admiral of the Fleet — Convener",
          committeeId: committeeMap.get("core-committee")!,
          publicEmail: "jeetpitale.synapse@gmail.com",
          consentGiven: true,
          isDemoData: true,
          sortOrder: 1,
        },
        {
          name: "Deputy Convener (Demo)",
          designation: "First Mate — Operations & Strategy",
          committeeId: committeeMap.get("core-committee")!,
          consentGiven: false,
          isDemoData: true,
          sortOrder: 2,
        },
        {
          name: "Sponsorship Head (Demo)",
          designation: "Royal Alliance Envoy — Sponsorship Lead",
          committeeId: committeeMap.get("sponsorship-team")!,
          publicEmail: "jeetpitale.synapse@gmail.com",
          consentGiven: true,
          isDemoData: true,
          sortOrder: 3,
        },
        {
          name: "Creative & Design Head (Demo)",
          designation: "Master Cartographer — Visual Direction",
          committeeId: committeeMap.get("design-team")!,
          consentGiven: false,
          isDemoData: true,
          sortOrder: 4,
        },
        {
          name: "Web & Systems Lead (Demo)",
          designation: "Chief Quartermaster — Technical Platform",
          committeeId: committeeMap.get("technical-team")!,
          consentGiven: false,
          isDemoData: true,
          sortOrder: 5,
        },
        {
          name: "Events Director (Demo)",
          designation: "Island Commander — Event Management",
          committeeId: committeeMap.get("event-management-team")!,
          consentGiven: false,
          isDemoData: true,
          sortOrder: 6,
        },
        {
          name: "Public Relations Lead (Demo)",
          designation: "Harbour Herald — Outreach & Media",
          committeeId: committeeMap.get("public-relations-team")!,
          consentGiven: false,
          isDemoData: true,
          sortOrder: 7,
        },
        {
          name: "Hospitality Coordinator (Demo)",
          designation: "Port Warden — Contingent Care",
          committeeId: committeeMap.get("hospitality-team")!,
          consentGiven: false,
          isDemoData: true,
          sortOrder: 8,
        },
      ],
    });
  }

  // 9. Announcements
  const existingAnnouncements = await prisma.announcement.count();
  if (existingAnnouncements === 0) {
    await prisma.announcement.createMany({
      data: [
        {
          title: "Proposed Dates Announced: 4–7 March 2027",
          body: "Synapse ’27 — Pirates of the Caribbean sets sail at Dhirubhai Ambani University (DA-IICT), Gandhinagar. Proposed dates are 4–7 March 2027. Official event confirmations and pass releases will appear here.",
          priority: "HIGH",
          isPublished: true,
        },
        {
          title: "Sponsorship & Partner Enquiries Open",
          body: "Organisations wishing to join The Royal Alliance for Synapse ’27 can reach out via jeetpitale.synapse@gmail.com or submit an enquiry on the Sponsors page.",
          priority: "NORMAL",
          isPublished: true,
        },
        {
          title: "Demo Portal Active for Early Crew Testing",
          body: "Event listings, team creation, and Razorpay sandbox testing are active in demonstration mode until the Organising Committee locks final schedules and pass prices.",
          priority: "NORMAL",
          isPublished: true,
        },
      ],
    });
  }

  // 10. Gallery Assets (Original generated visuals + official YouTube preview)
  const existingGallery = await prisma.galleryAsset.count();
  if (existingGallery === 0) {
    await prisma.galleryAsset.createMany({
      data: [
        {
          title: "The Black Pearl Horizon (Theme Concept Art)",
          category: "Campus Decorations",
          mediaType: GalleryMediaType.IMAGE,
          url: "/images/hero-galleon-fallback.jpg",
          caption: "Original Synapse ’27 maritime theme visual — Pirates of the Caribbean.",
          editionYear: "2027 Theme",
          isDemoData: true,
          sortOrder: 1,
        },
        {
          title: "Archipelago of the Five Islands (Chart Concept)",
          category: "Behind-the-Scenes",
          mediaType: GalleryMediaType.IMAGE,
          url: "/images/treasure-map-chart.jpg",
          caption: "Hand-crafted nautical chart representing Cultural, Tech, Creative, Literary & Entertainment islands.",
          editionYear: "2027 Theme",
          isDemoData: true,
          sortOrder: 2,
        },
        {
          title: "Ancient Captain’s Parchment Archive",
          category: "Behind-the-Scenes",
          mediaType: GalleryMediaType.IMAGE,
          url: "/images/parchment-texture.jpg",
          caption: "Textured parchment material study for Synapse ’27 print & web design.",
          editionYear: "2027 Theme",
          isDemoData: true,
          sortOrder: 3,
        },
        {
          title: "Synapse DA-IICT Official YouTube Channel",
          category: "Aftermovies",
          mediaType: GalleryMediaType.YOUTUBE,
          url: "https://www.youtube.com/@SynapseDAIICT",
          thumbnailUrl: "/images/hero-galleon-fallback.jpg",
          caption: "Watch official festival aftermovies and legacy highlights on @SynapseDAIICT.",
          editionYear: "Archive",
          isDemoData: false,
          sortOrder: 4,
        },
      ],
    });
  }

  // 11. FAQs
  const existingFaqs = await prisma.faqItem.count();
  if (existingFaqs === 0) {
    await prisma.faqItem.createMany({
      data: [
        {
          question: "Where and when is Synapse ’27 taking place?",
          answer:
            "Synapse ’27 is proposed for 4–7 March 2027 (four days) at Dhirubhai Ambani University (DA-IICT), Gandhinagar, Gujarat, India.",
          category: "General",
          sortOrder: 1,
        },
        {
          question: "How do I get my unique Synapse ID and register for events?",
          answer:
            "Create a participant account via 'Join the Crew'. You will automatically receive a unique Synapse ID (e.g., SYN27-XXXXXX) which lets you register individually, form crews, or join teams via invite code.",
          category: "Registration",
          sortOrder: 2,
        },
        {
          question: "Why do Pronites and Boarding Passes say 'Coming Soon' or 'Awaiting Approval'?",
          answer:
            "Per Synapse ’27 transparency policy, we do not publish unconfirmed artists, sponsors, or ticket pricing until formally approved by the Organising Committee.",
          category: "Passes & Pronites",
          sortOrder: 3,
        },
        {
          question: "How can organisations sponsor Synapse ’27?",
          answer:
            "Visit the Sponsors ('The Royal Alliance') page to submit a sponsorship enquiry or write directly to jeetpitale.synapse@gmail.com.",
          category: "Sponsorship",
          sortOrder: 4,
        },
      ],
    });
  }

  console.log("⚓ Synapse '27 seed complete!");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
