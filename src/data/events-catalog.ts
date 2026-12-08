import { RegistrationType } from "@prisma/client";

export interface OriginalEventSeed {
  slug: string;
  title: string;
  eventGroup: string;
  categorySlug:
    | "cultural-island"
    | "technology-island"
    | "creative-island"
    | "literary-island"
    | "entertainment-island";
  shortDescription: string;
  fullDescription: string;
  rules: string;
  eligibility: string;
  participationType: RegistrationType;
  minTeamSize: number;
  maxTeamSize: number;
  maxParticipants: number;
  venue: string;
  dayNumber: number;
  startIso: string;
  endIso: string;
  isFeatured: boolean;
}

export const ORIGINAL_SYNAPSE_EVENTS: OriginalEventSeed[] = [
  // Dance Events
  {
    slug: "footloose",
    title: "Footloose",
    eventGroup: "Dance Events",
    categorySlug: "cultural-island",
    shortDescription:
      "From hip-hop to contemporary, salsa to breakdance, Footloose brings together a vibrant mix of western dance styles. Watch talented performers light up the stage with energy, rhythm, and powerful expressions.",
    fullDescription:
      "From hip-hop to contemporary, salsa to breakdance, Footloose brings together a vibrant mix of western dance styles. Watch talented performers light up the stage with energy, rhythm, and powerful expressions.",
    rules:
      "1. Open to western dance styles (hip-hop, contemporary, salsa, breakdance, locking, popping, etc.).\n2. Audio tracks must be submitted prior to reporting time.\n3. Props are allowed subject to stage safety clearance.\n4. Official detailed rulebook updates will be published prior to Synapse ’27.",
    eligibility: "Open to college students with valid institute ID.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 4,
    maxTeamSize: 16,
    maxParticipants: 30,
    venue: "Open Air Theatre (OAT), DA-IICT",
    dayNumber: 1,
    startIso: "2027-03-04T17:30:00+05:30",
    endIso: "2027-03-04T20:30:00+05:30",
    isFeatured: true,
  },
  {
    slug: "naach",
    title: "Naach",
    eventGroup: "Dance Events",
    categorySlug: "cultural-island",
    shortDescription:
      "Get ready to witness dancers celebrate the beauty of our rich cultural heritage. Through classical and folk dance forms, performers bring grace, elegance, and tradition to life on stage.",
    fullDescription:
      "Get ready to witness dancers celebrate the beauty of our rich cultural heritage. Through classical and folk dance forms, performers bring grace, elegance, and tradition to life on stage.",
    rules:
      "1. Classical, semi-classical, and Indian folk dance forms are invited.\n2. Traditional attire and live/recorded accompaniment permitted as per stage guidelines.\n3. Official time limits and round structure will be confirmed by the Cultural Committee.",
    eligibility: "Open to collegiate soloists and folk/classical dance troupes.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 14,
    maxParticipants: 35,
    venue: "Open Air Theatre (OAT), DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T16:30:00+05:30",
    endIso: "2027-03-05T19:00:00+05:30",
    isFeatured: true,
  },
  {
    slug: "showdown",
    title: "Showdown",
    eventGroup: "Dance Events",
    categorySlug: "cultural-island",
    shortDescription:
      "Bring your A-game to this high-energy face-off! Dancers from different styles and backgrounds battle it out, showcasing raw talent, creativity, and confidence — only the best takes the crown.",
    fullDescription:
      "Bring your A-game to this high-energy face-off! Dancers from different styles and backgrounds battle it out, showcasing raw talent, creativity, and confidence — only the best takes the crown.",
    rules:
      "1. Knockout 1v1 / crew cypher face-off format on DJ beats.\n2. Freestyle adaptability, musicality, and stage presence are judged.\n3. Official battle bracket rules will be briefed at the arena.",
    eligibility: "Open to solo street & freestyle dancers.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 64,
    venue: "SAC Courtyard Arena, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T16:00:00+05:30",
    endIso: "2027-03-06T18:30:00+05:30",
    isFeatured: false,
  },

  // Music Events
  {
    slug: "battle-of-bands",
    title: "Battle of Bands",
    eventGroup: "Music Events",
    categorySlug: "cultural-island",
    shortDescription:
      "Experience the thrill as bands take over the stage with their passion for music. From soulful melodies to electrifying rock, this is where bands compete to win hearts and own the spotlight.",
    fullDescription:
      "Experience the thrill as bands take over the stage with their passion for music. From soulful melodies to electrifying rock, this is where bands compete to win hearts and own the spotlight.",
    rules:
      "1. Live performance only; pre-recorded backing tracks are not allowed.\n2. Standard drum kit and amplifier backline provided; bands bring personal guitars/pedals/sticks.\n3. Soundcheck and performance slot timings will be allotted upon registration.",
    eligibility: "Open to collegiate and youth live bands.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 3,
    maxTeamSize: 8,
    maxParticipants: 20,
    venue: "Open Air Theatre (OAT), DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T17:00:00+05:30",
    endIso: "2027-03-05T20:00:00+05:30",
    isFeatured: true,
  },
  {
    slug: "raaga-and-rhapsody",
    title: "Raaga & Rhapsody",
    eventGroup: "Music Events",
    categorySlug: "cultural-island",
    shortDescription:
      "Step into a world of soothing classical music and timeless melodies. Let the magic of ragas and surs captivate you as vocalists and instrumentalists create a truly soulful experience.",
    fullDescription:
      "Step into a world of soothing classical music and timeless melodies. Let the magic of ragas and surs captivate you as vocalists and instrumentalists create a truly soulful experience.",
    rules:
      "1. Open to Indian classical, semi-classical, and acoustic instrumental performances.\n2. Electronic tanpura/tabla apps permitted only where live accompaniment is unavailable.\n3. Detailed judging rubric covering sur, taal, and improvisation will be shared with finalists.",
    eligibility: "Open to vocalists and instrumentalists.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 4,
    maxParticipants: 40,
    venue: "Mini Auditorium, DA-IICT",
    dayNumber: 1,
    startIso: "2027-03-04T14:00:00+05:30",
    endIso: "2027-03-04T17:00:00+05:30",
    isFeatured: false,
  },
  {
    slug: "rave-knight",
    title: "Rave Knight",
    eventGroup: "Music Events",
    categorySlug: "cultural-island",
    shortDescription:
      "Turn up the volume and let the beats drop! Get ready for a night filled with powerful mixes, electrifying rhythms, and nonstop dancing as DJs take control of the console.",
    fullDescription:
      "Turn up the volume and let the beats drop! Get ready for a night filled with powerful mixes, electrifying rhythms, and nonstop dancing as DJs take control of the console.",
    rules:
      "1. Live DJ console mixing competition / showcase.\n2. Pre-mixed sets are disqualified; harmonic mixing, transitions, and crowd energy are evaluated.\n3. Standard CDJ/controller setup details will be shared prior to reporting.",
    eligibility: "Open to student DJs and electronic music producers.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 24,
    venue: "Main Lawn Console Stage, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T20:00:00+05:30",
    endIso: "2027-03-06T22:30:00+05:30",
    isFeatured: false,
  },
  {
    slug: "rap-battle",
    title: "Rap Battle",
    eventGroup: "Music Events",
    categorySlug: "cultural-island",
    shortDescription:
      "Spit your truth, drop your bars, and own the mic. This open rap battle is all about expressing thoughts, emotions, and stories through powerful words and sharp flows.",
    fullDescription:
      "Spit your truth, drop your bars, and own the mic. This open rap battle is all about expressing thoughts, emotions, and stories through powerful words and sharp flows.",
    rules:
      "1. Original verses only in showcase rounds; freestyle/cypher rounds on live beats.\n2. Strictly zero hate speech or personal harassment.\n3. Judged on lyricism, flow, delivery, and cadence.",
    eligibility: "Open to solo MCs and lyricists.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 40,
    venue: "Banyan Amphitheatre, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T15:00:00+05:30",
    endIso: "2027-03-05T17:30:00+05:30",
    isFeatured: false,
  },

  // Theater
  {
    slug: "mime-out-loud",
    title: "Mime-Out-Loud",
    eventGroup: "Theater",
    categorySlug: "cultural-island",
    shortDescription:
      "When words fall silent, expressions take over. Experience powerful stories told through actions, emotions, and gestures in this captivating mime event.",
    fullDescription:
      "When words fall silent, expressions take over. Experience powerful stories told through actions, emotions, and gestures in this captivating mime event.",
    rules:
      "1. Zero spoken words or dialogues permitted on stage.\n2. Background instrumental score / sound effects allowed.\n3. White/thematic face paint and monochrome costumes encouraged.",
    eligibility: "Open to collegiate theatre crews.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 3,
    maxTeamSize: 10,
    maxParticipants: 20,
    venue: "Mini Auditorium, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T11:00:00+05:30",
    endIso: "2027-03-05T13:30:00+05:30",
    isFeatured: false,
  },
  {
    slug: "nukkad-natak",
    title: "Nukkad Natak",
    eventGroup: "Theater",
    categorySlug: "cultural-island",
    shortDescription:
      "Watch street theatre come alive with bold performances that highlight social issues. With strong messages and impactful acting, this event sparks awareness and reflection.",
    fullDescription:
      "Watch street theatre come alive with bold performances that highlight social issues. With strong messages and impactful acting, this event sparks awareness and reflection.",
    rules:
      "1. Street play performed in an open circular arena without microphones or electrical amplification.\n2. Traditional acoustic percussion (dholak, daf, flute) permitted.\n3. Scripts must respect campus decency norms.",
    eligibility: "Open to college dramatics societies.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 6,
    maxTeamSize: 20,
    maxParticipants: 18,
    venue: "Fountain Plaza, DA-IICT",
    dayNumber: 1,
    startIso: "2027-03-04T15:30:00+05:30",
    endIso: "2027-03-04T18:00:00+05:30",
    isFeatured: true,
  },
  {
    slug: "stage-play",
    title: "Stage Play",
    eventGroup: "Theater",
    categorySlug: "cultural-island",
    shortDescription:
      "Get immersed in gripping stories as actors bring drama, emotions, and narratives to life. A perfect blend of storytelling and performance awaits you on stage.",
    fullDescription:
      "Get immersed in gripping stories as actors bring drama, emotions, and narratives to life. A perfect blend of storytelling and performance awaits you on stage.",
    rules:
      "1. Proscenium theatrical production with lighting and sound cues.\n2. Teams manage their own portable set pieces within setup time limits.\n3. Original or adapted scripts permitted with credits.",
    eligibility: "Open to college theatre teams.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 4,
    maxTeamSize: 16,
    maxParticipants: 16,
    venue: "Main Auditorium, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T14:00:00+05:30",
    endIso: "2027-03-06T17:30:00+05:30",
    isFeatured: false,
  },
  {
    slug: "mono-acte",
    title: "Mono Acte",
    eventGroup: "Theater",
    categorySlug: "cultural-island",
    shortDescription:
      "A solo performer, countless emotions. Witness an engaging mix of drama, movement, and expression as artists captivate the audience all by themselves.",
    fullDescription:
      "A solo performer, countless emotions. Witness an engaging mix of drama, movement, and expression as artists captivate the audience all by themselves.",
    rules:
      "1. Solo acting performance; maximum 1 backstage assistant for light/sound cues.\n2. Minimal handheld props permitted.\n3. Language: English, Hindi, or Gujarati.",
    eligibility: "Open to individual performers.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 35,
    venue: "Lecture Theatre 2, DA-IICT",
    dayNumber: 4,
    startIso: "2027-03-07T11:00:00+05:30",
    endIso: "2027-03-07T13:30:00+05:30",
    isFeatured: false,
  },

  // Fashion
  {
    slug: "rampage",
    title: "Rampage",
    eventGroup: "Fashion",
    categorySlug: "cultural-island",
    shortDescription:
      "Lights, camera, fashion! Watch budding designers express their creativity, independence, and boldness as they illustrate their stories while the most glamorous models walk to the pumping beats.",
    fullDescription:
      "Lights, camera, fashion! Watch budding designers express their creativity, independence, and boldness as they illustrate their stories while the most glamorous models walk to the pumping beats.",
    rules:
      "1. Thematic fashion runway showcase by college teams.\n2. Teams must submit audio tracks and lighting cues prior to technical rehearsal.\n3. Garments and props must be safe for stage ramps.",
    eligibility: "Open to college fashion crews.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 6,
    maxTeamSize: 16,
    maxParticipants: 18,
    venue: "Open Air Theatre (OAT), DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T18:00:00+05:30",
    endIso: "2027-03-06T20:00:00+05:30",
    isFeatured: true,
  },
  {
    slug: "coscon",
    title: "CosCon",
    eventGroup: "Fashion",
    categorySlug: "creative-island",
    shortDescription:
      "Dive into CosCon, where cosplay magic happens with anime, Bollywood, Hollywood, or any character you fancy. Join the lively character parade, celebrate cross-cultural creativity, and revel in a day of diverse, character-driven festivities. Unleash your imagination, it's time to bring fantasy to life and steal the show!",
    fullDescription:
      "Dive into CosCon, where cosplay magic happens with anime, Bollywood, Hollywood, or any character you fancy. Join the lively character parade, celebrate cross-cultural creativity, and revel in a day of diverse, character-driven festivities. Unleash your imagination, it's time to bring fantasy to life and steal the show!",
    rules:
      "1. Cosplay costumes across anime, cinema, comics, gaming, and maritime folklore welcome.\n2. All cosplay props must be foam/cardboard/non-metallic and pass safety inspection.\n3. Includes character walk and short on-stage skit.",
    eligibility: "Open to solo cosplayers and duos.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 80,
    venue: "SAC Courtyard Stage, DA-IICT",
    dayNumber: 4,
    startIso: "2027-03-07T15:00:00+05:30",
    endIso: "2027-03-07T17:30:00+05:30",
    isFeatured: true,
  },

  // Photo and Art
  {
    slug: "stroke-of-genius",
    title: "Stroke of Genius",
    eventGroup: "Photo and Art",
    categorySlug: "creative-island",
    shortDescription:
      "Grab your brushes and paint down your thoughts and imaginations on some piece of merch.",
    fullDescription:
      "Grab your brushes and paint down your thoughts and imaginations on some piece of merch.",
    rules:
      "1. On-spot merchandise painting challenge; base merch canvas provided at the venue.\n2. Basic acrylic paints and brushes supplied; participants may bring specialised fabric markers.\n3. Judged on originality, neatness, and thematic storytelling.",
    eligibility: "Open to all registered festival participants.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 75,
    venue: "Studio Pavilion, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T11:30:00+05:30",
    endIso: "2027-03-05T14:00:00+05:30",
    isFeatured: false,
  },
  {
    slug: "synapshot",
    title: "SynapShot",
    eventGroup: "Photo and Art",
    categorySlug: "creative-island",
    shortDescription:
      "Capture the best moments of Synapse with your phone and let your creativity run wild! Whether it’s a reel, time lapse, vlog, or anything else – show off your talent and unique perspective. It’s your chance to make memories and share them with the world!",
    fullDescription:
      "Capture the best moments of Synapse’25 / Synapse ’27 with your phone and let your creativity run wild! Whether it’s a reel, time lapse, vlog, or anything else – show off your talent and unique perspective. It’s your chance to make memories and share them with the world!.",
    rules:
      "1. Shot exclusively on smartphones during the festival window.\n2. Formats accepted: vertical reels, time-lapses, or short campus vlogs.\n3. All footage must be original and captured within campus.",
    eligibility: "Open to solo creators and videographers.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 120,
    venue: "DA-IICT Campus Grounds (Reporting: Fountain Plaza)",
    dayNumber: 1,
    startIso: "2027-03-04T12:00:00+05:30",
    endIso: "2027-03-04T17:00:00+05:30",
    isFeatured: false,
  },

  // Gaming Events
  {
    slug: "battledrome",
    title: "Battledrome",
    eventGroup: "Gaming Events",
    categorySlug: "entertainment-island",
    shortDescription:
      "You are never too old for video games. Bring out the controllers, keep your thumbs rested, and join the showdown for ultimate glory. Display great use of strategy, tactics, and planning across titles like AOE, CounterStrike, DOTA, NFS Most Wanted, and FIFA.",
    fullDescription:
      "You are never too old for video games. Bring out the controllers, keep your thumbs rested, and join the showdown for ultimate glory. Leave humanity behind these wars. Display great use of strategy, tactics, and planning in a wide variety of the most engaging games. Test your skills at ADE, CounterStrike, DOTA, NFS Most Wanted, and FIFA.",
    rules:
      "1. Multi-title LAN & console esports arena (specific game brackets announced prior to festival).\n2. Fair-play and anti-cheat rules strictly enforced.\n3. Participants may bring personal peripherals (mouse/headset/controller) subject to admin check.",
    eligibility: "Open to solo gamers and esports squads.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 5,
    maxParticipants: 150,
    venue: "CEP Gaming Arena, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T10:00:00+05:30",
    endIso: "2027-03-05T18:00:00+05:30",
    isFeatured: true,
  },

  // Fun Events
  {
    slug: "hunger-hikes",
    title: "Hunger Hikes",
    eventGroup: "Fun Events",
    categorySlug: "entertainment-island",
    shortDescription:
      "Foodies Alert!! A treasure hunt, but full of food. Showcase your knowledge about food, get subsequent clues and find the treasure in teams.",
    fullDescription:
      "Foodies Alert!! A treasure hunt, but full of food. Showcase your knowledge about food, get subsequent clues and find the treasure in teams.",
    rules:
      "1. Teams solve culinary trivia, tasting riddles, and campus checkpoint clues.\n2. All team members must stay together throughout the hunt.\n3. Please notify coordinators of any food allergies prior to start.",
    eligibility: "Open to teams of 2–4 food enthusiasts.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 2,
    maxTeamSize: 4,
    maxParticipants: 50,
    venue: "Cafeteria & Campus Lawns, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T14:00:00+05:30",
    endIso: "2027-03-05T16:30:00+05:30",
    isFeatured: false,
  },
  {
    slug: "synapse-got-latent",
    title: "Synapse Got Latent",
    eventGroup: "Fun Events",
    categorySlug: "entertainment-island",
    shortDescription:
      "The show where ANY talent is fair game! Got a quirky skill that’ll wow (or confuse) the crowd? Sing, dance, juggle, or do something totally wild — the weirder, the better!",
    fullDescription:
      "The show where ANY talent is fair game! Got a quirky skill that’ll wow (or confuse) the crowd? Now’s your chance to shine! Sing, dance, juggle, or do something totally wild – our judges will score your performance, but remember, the weirder, the better! Come show off your talent and let’s make this a night to remember!",
    rules:
      "1. 3–5 minute stage slot for any safe, original, or wonderfully unconventional talent.\n2. Live panel scoring & crowd reaction rounds.\n3. No dangerous stunts, fire, or offensive material.",
    eligibility: "Open to solo performers and duos.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 45,
    venue: "Lecture Theatre 1, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T15:00:00+05:30",
    endIso: "2027-03-06T17:30:00+05:30",
    isFeatured: true,
  },
  {
    slug: "crimes-and-clues",
    title: "Crimes & Clues",
    eventGroup: "Fun Events",
    categorySlug: "entertainment-island",
    shortDescription:
      "Borrow Sherlock Holmes’ hat and solve some of the trickiest riddles with Google by your side.",
    fullDescription:
      "Borrow Sherlock Holmes’ hat and solve some of the trickiest riddles with Google by your side.",
    rules:
      "1. Investigative mystery hunt combining physical dossier clues, cipher puzzles, and rapid web sleuthing.\n2. Teams race to deduce culprit, motive, and method.\n3. Fastest accurate case submission wins.",
    eligibility: "Open to teams of 2–3 sleuths.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 2,
    maxTeamSize: 3,
    maxParticipants: 60,
    venue: "CEP Classrooms, DA-IICT",
    dayNumber: 1,
    startIso: "2027-03-04T14:30:00+05:30",
    endIso: "2027-03-04T17:30:00+05:30",
    isFeatured: false,
  },

  // Technical Events
  {
    slug: "code-mutants",
    title: "Code Mutants",
    eventGroup: "Technical Events",
    categorySlug: "technology-island",
    shortDescription:
      "Show off your programming skills, work as quickly as you can to beat the clock, and solve as many problems as you can. This competitive coding contest will challenge your speed and accuracy.",
    fullDescription:
      "Show off your programming skills, work as quickly as you can beat the dock, and solve as many problems as you can. This competitive coding contest will challenge your speed and accuracy.",
    rules:
      "1. Algorithmic programming contest scored on accuracy and time penalty.\n2. Supported languages: C++, Python, Java.\n3. Plagiarism or unauthorised external aid results in immediate disqualification.",
    eligibility: "Open to undergraduate & postgraduate students.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 180,
    venue: "Lab Building 101–104, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T10:30:00+05:30",
    endIso: "2027-03-05T13:30:00+05:30",
    isFeatured: true,
  },
  {
    slug: "tech-hunt",
    title: "Tech Hunt",
    eventGroup: "Technical Events",
    categorySlug: "technology-island",
    shortDescription:
      "Embark on a coding adventure where solving challenges unlocks the next code quest. Maneuver through a series of challenges, strategize your moves, and race to crack the final coding treasure.",
    fullDescription:
      "Embark on a coding adventure where solving challenges unlocks the next code quest. Maneuver through a series of challenges, strategize your moves, and race to crack the final coding treasure. Claim glory, prizes, and the title of Tech Hunt Champion!",
    rules:
      "1. Progressive multi-stage coding & debugging treasure quest.\n2. Each solved challenge unlocks coordinates/keys to the next stage.\n3. Solo or pair entries depending on final round format.",
    eligibility: "Open to college coders and problem solvers.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 100,
    venue: "CEP Computer Labs, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T10:00:00+05:30",
    endIso: "2027-03-06T13:30:00+05:30",
    isFeatured: true,
  },
  {
    slug: "anweshan",
    title: "Anweshan",
    eventGroup: "Technical Events",
    categorySlug: "technology-island",
    shortDescription:
      "Got an idea that is intriguing and can create an impact? Use the latest technology and research to solve current societal issues and blow other researchers' minds with your findings!",
    fullDescription:
      "Got an idea that is intriguing and can create an impact? With the advancement of the latest technology, research on how to use that technology to solve current societal issues has taken a huge breakthrough. Come and blow other researchers' minds with your findings!",
    rules:
      "1. Submit abstract and technical presentation/prototype focusing on real-world societal impact.\n2. Evaluated on novelty, feasibility, technical depth, and social relevance.\n3. Finalists present before an academic & industry jury.",
    eligibility: "Open to student researchers and innovators across disciplines.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 3,
    maxParticipants: 50,
    venue: "CEP Seminar Hall, DA-IICT",
    dayNumber: 1,
    startIso: "2027-03-04T11:00:00+05:30",
    endIso: "2027-03-04T15:00:00+05:30",
    isFeatured: true,
  },

  // Informal Events
  {
    slug: "prom-night",
    title: "Prom Night",
    eventGroup: "Informal Events",
    categorySlug: "entertainment-island",
    shortDescription:
      "Get those dashing shirts and elegant dresses out and groove to your favorite romances with your partners. This is one of those quintessentially iconic events you have to experience at least once.",
    fullDescription:
      "Get those dashing shirts and elegant dresses out and grove to your favorite romances with your partners. This is one of those quintessentially iconic events you have to experience at least once.",
    rules:
      "1. Formal or themed attire required for entry.\n2. Valid Synapse ID and festival pass verification at the courtyard gate.\n3. Respectful conduct expected throughout the evening.",
    eligibility: "Open to registered festival participants (solo or pairs).",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 250,
    venue: "Heritage Courtyard, DA-IICT",
    dayNumber: 4,
    startIso: "2027-03-07T18:30:00+05:30",
    endIso: "2027-03-07T20:30:00+05:30",
    isFeatured: true,
  },
  {
    slug: "shailee",
    title: "Shailee",
    eventGroup: "Informal Events",
    categorySlug: "literary-island",
    shortDescription:
      "A pen is definitely mightier than a sword — prove this stance in competitions like the spelling bee, creative writing, challenging crosswords, shayris, and innovative workshops.",
    fullDescription:
      "A pen is definitely mightier than a sword and here's a golden chance to prove this stance by participating in various online competitions like the spelling bee, creative writing, challenging crosswords, shayris, and some innovative workshops.",
    rules:
      "1. Includes creative writing, shayri, crosswords, and spelling bee challenges.\n2. Entries must be original; plagiarism leads to disqualification.\n3. Specific prompt and submission links announced ahead of rounds.",
    eligibility: "Open to writers, poets, and wordsmiths.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 120,
    venue: "Banyan Amphitheatre & Online Portal, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T14:00:00+05:30",
    endIso: "2027-03-06T17:00:00+05:30",
    isFeatured: false,
  },
  {
    slug: "quiz-a-palooza",
    title: "Quiz-a-Palooza",
    eventGroup: "Informal Events",
    categorySlug: "literary-island",
    shortDescription:
      "Work up those gray cells and test your logic and knowledge with quizzes across Gujarat’s finest university quizzing circles.",
    fullDescription:
      "You can tell a man is wise by his questions. Work up those gray cells and test your logic and knowledge with quizzes that satisfy your interests. With participants from some of the best universities in India, be there to experience the very best of Gujarat’s quizzing circles.",
    rules:
      "1. Written preliminary round followed by stage finals (pounce & bounce format).\n2. Electronic devices strictly prohibited during rounds.\n3. Quizmaster’s decision is final.",
    eligibility: "Open to teams of 1–3 quizzers.",
    participationType: RegistrationType.TEAM,
    minTeamSize: 1,
    maxTeamSize: 3,
    maxParticipants: 80,
    venue: "Mini Auditorium, DA-IICT",
    dayNumber: 3,
    startIso: "2027-03-06T10:30:00+05:30",
    endIso: "2027-03-06T13:30:00+05:30",
    isFeatured: true,
  },

  // Formal Events
  {
    slug: "samwaad",
    title: "Samwaad",
    eventGroup: "Formal Events",
    categorySlug: "literary-island",
    shortDescription:
      "A great platform for debaters with varied political preferences, perspectives, and personalities to engage in structured, high-calibre discourse.",
    fullDescription:
      "A great platform for the debaters with varied political preferences, perspectives, and personalities out there to display.",
    rules:
      "1. Structured parliamentary / policy debate format.\n2. Motions and speaking times announced before each round.\n3. Respectful parliamentary decorum mandatory.",
    eligibility: "Open to collegiate debaters.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 60,
    venue: "Lecture Theatre 2, DA-IICT",
    dayNumber: 2,
    startIso: "2027-03-05T10:00:00+05:30",
    endIso: "2027-03-05T15:30:00+05:30",
    isFeatured: true,
  },
  {
    slug: "math-ify",
    title: "MATH-IFY",
    eventGroup: "Formal Events",
    categorySlug: "technology-island",
    shortDescription:
      "Bring out the wit in you as you face the nuttiest problems Math has to offer.",
    fullDescription:
      "Bring out the wit in you as you face the nuttiest problems Math has to offer.",
    rules:
      "1. Logic, combinatorics, probability, and mathematical puzzle marathon.\n2. Calculators or phones not permitted unless specified for a tie-breaker.\n3. Accuracy and elegance of proof/solution determine winners.",
    eligibility: "Open to students across all branches.",
    participationType: RegistrationType.BOTH,
    minTeamSize: 1,
    maxTeamSize: 2,
    maxParticipants: 100,
    venue: "Lecture Theatre 3, DA-IICT",
    dayNumber: 4,
    startIso: "2027-03-07T10:30:00+05:30",
    endIso: "2027-03-07T13:00:00+05:30",
    isFeatured: false,
  },
  {
    slug: "synocubix",
    title: "Synocubix",
    eventGroup: "Formal Events",
    categorySlug: "creative-island",
    shortDescription:
      "Show off your speedcubing skills with time as your worst enemy. Solve the toughest Rubik’s cube puzzles known to man and earn the title of cubing master.",
    fullDescription:
      "If you think you’ve got the talent, come show off your skills, with time being your worst enemy. Solve the toughest Rubik’s cube puzzles known to man, watch the pieces fall into place before the eyes, and earn the title of cubing master.",
    rules:
      "1. Standard WCA-inspired inspection (15s) and timer protocol.\n2. Categories such as 3x3x3, 2x2x2, Pyraminx, and special variants announced at check-in.\n3. Participants bring their own competition-ready speedcubes.",
    eligibility: "Open to individual speedcubers.",
    participationType: RegistrationType.INDIVIDUAL,
    minTeamSize: 1,
    maxTeamSize: 1,
    maxParticipants: 70,
    venue: "SAC Lounge, DA-IICT",
    dayNumber: 4,
    startIso: "2027-03-07T11:30:00+05:30",
    endIso: "2027-03-07T14:30:00+05:30",
    isFeatured: false,
  },
];
