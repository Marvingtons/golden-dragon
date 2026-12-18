/**
 * The teachers: the founder block (landing page and /team) and the team wall (/team).
 * Source: reference/hwgd-team-pack/team.json (role_team_page, bio_draft, facts), headshots matched
 * against team-check-sheet.jpg. Mr. Brandon is left out: no headshot.
 *
 * `cred` (the one credential line on each card) and `tags` (the wall's filters) are drawn from each
 * teacher's facts.
 */

import { WUSHU } from "@/content/site";

export type TeamTag = "wushu" | "stem" | "chinese" | "art";

export const teamFilters: readonly { readonly id: TeamTag | "all"; readonly label: string }[] = [
  { id: "all", label: "Everyone" },
  { id: "wushu", label: "Wushu and movement" },
  { id: "stem", label: "STEM" },
  { id: "chinese", label: "Chinese" },
  { id: "art", label: "Art" },
];

export type Teacher = {
  readonly slug: string;
  readonly name: string;
  readonly role: string;
  /** public/team/<slug>.jpg, 4:5. */
  readonly photo: string;
  /** One line in small dark-gold capitals, always visible on the card. */
  readonly cred?: string;
  readonly tags: readonly TeamTag[];
  /** The drawer. Left out where the owner has not confirmed one. */
  readonly bio?: string;
  readonly facts?: readonly string[];
};

const photo = (slug: string) => `/team/${slug}.jpg`;

export const founder = {
  slug: "ms-huang",
  name: "Ms. Huang",
  role: "Founder and Principal",
  photo: photo("ms-huang"),
  alt: "Ms. Huang, founder and principal of HWGD Academy, in the school's green polo",
  /** The character stamped on the portrait's corner. */
  seal: "武",
  // From team.json bio_draft.
  lede: `Ms. Huang founded Hong Wu Kung Fu Taichi Academy and runs Golden Dragon After School. In China she was a professional athlete in ${WUSHU}, and taught it at Ningbo University. She has been teaching in the U.S. since 2005.`,
  // From team.json facts.
  path: [
    { title: "Athlete", body: "Professional wushu athlete in China" },
    { title: "Professor", body: "Taught wushu at Ningbo University" },
    { title: "2005", body: "Moved to the U.S. and began teaching here" },
    { title: "Founder", body: "Founded Hong Wu Kung Fu Taichi Academy and Golden Dragon After School" },
  ],
} as const;

export const teachersSection = {
  id: "teachers",
  kicker: ["The teachers", "Who your child learns from"],
  title: "Taught by people who have",
  highlight: "done it.",
  /** Between the founder and the three words: the meaning behind the motto. */
  // TODO confirm with owner: the paragraph, the saying and its caption.
  wish: {
    body: "In Chinese, parents wish for their child to become a dragon: strong, capable, ready to rise. Ms. Huang has been helping children do that since 2005.",
    saying: "望子成龙",
    caption: "wàng zǐ chéng lóng: to hope your child becomes a dragon",
  },
  wordsTitle: "The three words she built the school on",
  more: { label: "Meet the whole team", href: "/team" },
} as const;

export const teamPage = {
  kicker: ["The teachers", "Everyone your child will meet"],
  title: "Our teachers",
  filterLabel: "Filter teachers",
  open: "More about",
  close: "Close",
  closing: "The best way to meet them is to come in.",
  cta: { label: "Try a class", href: "/try-a-class" },
} as const;

/** The wall, in team-page order, without the founder. */
export const team: readonly Teacher[] = [
  {
    slug: "ms-alina",
    name: "Ms. Alina",
    role: "Gymnastic Teacher",
    photo: photo("ms-alina"),
    cred: "Master of Sport, sports acrobatics",
    tags: ["wushu"],
    bio: "Ms. Alina brings more than 15 years in fitness, gymnastics and athlete development. A former professional athlete, she holds the Master of Sport title in sports acrobatics.",
    facts: [
      "15+ years in fitness, gymnastics and athlete development",
      "Former professional athlete, Master of Sport in Sports Acrobatics",
      "Personal trainer and gymnastics coach",
    ],
    // TODO confirm with owner: headshot is a different style (studio, no uniform, was pre-cropped to a circle). Consider a new photo to match the set.
  },
  {
    slug: "ms-katie",
    name: "Ms. Katie",
    role: "Math | Python Teacher",
    photo: photo("ms-katie"),
    cred: "UCLA, social data science",
    tags: ["stem"],
    bio: "Ms. Katie studied sociology and social data science at UCLA and has taught STEM to grades 2 through 6. She also volunteers as a tutor with San Diego Refugee Tutoring.",
    facts: [
      "B.A. Sociology, minor in Social Data Science, UCLA",
      "Has taught STEM to grades 2 to 6",
      "Volunteer tutor with San Diego Refugee Tutoring",
      "Former marketing research analyst",
    ],
  },
  {
    slug: "mr-josh",
    name: "Mr. Josh",
    role: "FLL | Robotic | Math Teacher",
    photo: photo("mr-josh"),
    cred: "UC San Diego, applied mathematics",
    tags: ["stem"],
    bio: "Mr. Josh studied applied mathematics and engineering mechanics at UC San Diego. He coaches FLL Robotics, teaches Noetic math strategies and helps with homework.",
    facts: [
      "UCSD, Applied Mathematics major, Engineering Mechanics minor",
      "Involved with PLTW, FRC and SASE",
      "Teaches FLL Robotics, Noetic math strategies and homework support",
    ],
    // TODO confirm with owner: headshot is a low-quality cutout with jagged edges and no uniform. Needs a new photo.
  },
  {
    slug: "ms-shelly",
    name: "Ms. Shelly",
    role: "Visual Art | Office Manager",
    photo: photo("ms-shelly"),
    cred: "UC San Diego, visual art",
    tags: ["art"],
    bio: "Ms. Shelly holds a visual art degree from UC San Diego and works across traditional and digital illustration. She teaches visual art and keeps the office running.",
    facts: [
      "Degree in Visual Art (Media), UC San Diego",
      "Works in traditional and digital media and illustration",
      "Background in film, photography and cross-cultural studies",
    ],
    // TODO confirm with owner: the team page adds Visual Art to Office Manager.
  },
  {
    slug: "ms-mia",
    name: "Ms. Mia",
    role: "Art Instructor | Illustrator | Author",
    photo: photo("ms-mia"),
    tags: ["art"],
    // TODO confirm with owner: role conflict (team page: Art Instructor, Illustrator, Author; details page: Chinese Teacher, with a broadcasting bio that reads like someone else's). Name, role and photo only until confirmed.
  },
  {
    slug: "mr-tony",
    name: "Mr. Tony",
    role: "Activities Coordinator",
    photo: photo("mr-tony"),
    cred: "Award-winning game designer",
    tags: ["stem"],
    bio: "Mr. Tony is an award-winning game designer and producer with a graphic design degree from Arizona State University and a background in mechanical and industrial design.",
    facts: [
      "Award-winning game designer and producer",
      "Background in graphic design, mechanical systems and industrial design",
      "Graphic Design degree, Arizona State University",
    ],
    // TODO confirm with owner: role conflict (team page: Activities Coordinator; details page: Mathematics & FLL Robotics Teacher).
  },
  {
    slug: "ms-li",
    name: "Ms. Li",
    role: "Chinese Teacher",
    photo: photo("ms-li"),
    cred: "Taught Mandarin at Southwest University",
    tags: ["chinese"],
    bio: "Ms. Li taught Mandarin at Southwest University in China and worked as a television host in Chongqing and Beijing before joining HWGD in 2025.",
    facts: [
      "Taught Mandarin at Southwest University in China",
      "Former TV host for Chongqing Television and Beijing Television",
      "Managed KAKU Cartoon Satellite TV",
      "Joined in early 2025",
    ],
  },
  {
    slug: "mr-willis",
    name: "Mr. Willis",
    role: "Creative Arts Leader",
    photo: photo("mr-willis"),
    cred: "25+ years teaching Chinese martial arts",
    tags: ["wushu", "stem"],
    bio: "Mr. Willis has coached and taught Chinese martial arts for more than 25 years. He has also worked as a STEM coach and FIRST Lego League mentor.",
    facts: [
      "25+ years coaching and teaching Chinese martial arts",
      "Founder and owner of an after-school enrichment program",
      "STEM coach and FIRST Lego League mentor",
    ],
    // TODO confirm with owner: role conflict (team page: Creative Arts Leader; details page: Head of School & Martial Arts Teacher).
  },
  {
    slug: "ms-wu",
    name: "Ms. Wu",
    role: "Chinese Teacher",
    photo: photo("ms-wu"),
    cred: "Tianjin Normal University, art",
    tags: ["chinese", "art"],
    bio: "Ms. Wu graduated from the art department of Tianjin Normal University and ran her own art studio. She joined HWGD in 2021 and teaches Chinese and art.",
    facts: [
      "Art Department graduate, Tianjin Normal University",
      "Previously founded her own art studio",
      "Joined in 2021 as a Chinese and Art teacher",
    ],
  },
  {
    slug: "ms-cao",
    name: "Ms. Cao",
    role: "Martial arts teacher",
    photo: photo("ms-cao"),
    cred: "M.A. Chinese Studies, National University of Singapore",
    tags: ["chinese", "wushu"],
    bio: "Ms. Cao holds degrees from Shanghai Normal University and the National University of Singapore and taught Chinese for nearly 20 years in China and Singapore.",
    facts: [
      "B.A. Chinese Language, Literature and Education, Shanghai Normal University",
      "M.A. Chinese Studies, National University of Singapore",
      "Nearly 20 years teaching Chinese at secondary level in China and Singapore",
      "Has taught in U.S. after-school programs including Huaxia Chinese School",
    ],
    // TODO confirm with owner: role conflict (team page: Martial arts teacher; details page: Chinese Teacher, and the bio is all Chinese teaching).
  },
];

/** The landing page's founder stage (components/team/FounderStage.tsx). */
export const founderStage = {
  /** The landing page's lede, from the founder demo. /team keeps `founder.lede`. */
  lede: `Before she opened a school, Ms. Huang competed in China as a professional athlete in ${WUSHU}, and taught it at Ningbo University. Everything here is built on what that training taught her.`,
  stats: [
    { value: 2005, from: 1980, suffix: "", label: "Teaching in the U.S. since" },
    // TODO confirm with owner: the number of teachers. It is this file: the wall plus the founder.
    { value: team.length + 1, from: 0, suffix: "", label: "Teachers, each a specialist" },
    // TODO confirm with owner: from Mr. Willis's bio (25+ years coaching and teaching Chinese martial arts).
    { value: 25, from: 0, suffix: "+", label: "Years of wushu coaching on staff" },
  ],
} as const;
