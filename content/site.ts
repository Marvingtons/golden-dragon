/** Every string, number, link, list and photo on the site. Components hold no copy. */

export type Link = { readonly label: string; readonly href: string };
export type Tone = "sand" | "dusk" | "gold" | "clay";

/**
 * One photo slot. With `src` it renders the photo; without, the gradient placeholder showing
 * `label` and `shot` (the brief for the photo to take).
 */
export type PhotoSlot = {
  readonly src?: string;
  readonly alt: string;
  readonly label: string;
  readonly shot?: string;
  readonly tone: Tone;
  /** CSS object-position: the focal point kept in frame when the crop is tight. */
  readonly position?: string;
  readonly sizes: string;
  readonly priority?: boolean;
};

const REGISTER = "https://app.jackrabbitclass.com/regv2.asp?id=558176";
/** Every "Book a tour" goes here. */
const TOUR = "/try-a-class";

export const business = {
  name: "Golden Dragon Afterschool",
  shortName: "Golden Dragon",
  alternateName: "HWGD Academy",
  street: "4040 Sorrento Valley Blvd, Suite C",
  city: "San Diego",
  region: "CA",
  postalCode: "92121",
  country: "US",
  phone: "(858) 568-6542",
  phoneHref: "tel:+18585686542",
  email: "wushu.taiji@gmail.com",
  mapsUrl: "https://maps.google.com/?q=4040+Sorrento+Valley+Blvd+Suite+C+San+Diego+CA+92121",
  registerUrl: REGISTER,
  hours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
      label: "Mon to Fri 9:00 AM to 6:00 PM",
      /** School pickup runs on these days: the status chip says "pickup until". */
      pickup: true,
    },
    { days: ["Saturday"], opens: "10:00", closes: "18:00", label: "Sat 10:00 AM to 6:00 PM" },
  ],
} as const;

/**
 * The school's motto and the subtitle always set directly under it. Shown only through
 * components/brand/Motto.tsx, so the lockup never drifts; metadata and JSON-LD read it from here too.
 */
// TODO confirm with owner: the motto and its subtitle.
export const brandMotto = {
  line: "Raise a dragon.",
  /** The word the gold brush stroke paints under. Must end `line`. */
  highlight: "dragon.",
  support: "The foundation for anything they choose to become.",
} as const;

/** How "wushu" is explained, once, in the sentence where a page first uses it. */
// TODO confirm with owner: the wording of the explanation.
export const WUSHU = "wushu, the performance martial art you have seen in kung fu films";

/** The age range, e.g. "5 to 14". Left out of every sentence until the owner supplies it. */
// TODO confirm with owner: the ages.
const ages: string | null = null;

/** Set NEXT_PUBLIC_SITE_URL to the live origin for absolute URLs in metadata and JSON-LD. */
export const siteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL || undefined;

export const homeMeta = {
  // TODO confirm with owner: title and description.
  title: "HWGD Academy | Kids Martial Arts and After School in Sorrento Valley, San Diego",
  titleTemplate: "%s | Golden Dragon Afterschool",
  description: `Kids martial arts, homework help and enrichment every afternoon, with school pickup. Confidence, discipline and strength${
    ages ? ` for ages ${ages}` : ""
  }. Try a class.`,
  /** The social preview: its title, and the image's alt text. */
  ogTitle: `${brandMotto.line} Kids martial arts and after school in San Diego`,
  ogImageAlt: `${brandMotto.line} ${brandMotto.support} HWGD Academy, San Diego.`,
} as const;

/** Routes that render a title only for now. */
export const pages = {
  afterSchool: {
    title: "After School",
    description:
      "Daily bus pickup, homework help and enrichment for elementary and middle school students in San Diego.",
  },
  enrichment: {
    title: "Enrichment",
    description:
      "Languages, STEM, arts and performance classes at Golden Dragon Afterschool in Sorrento Valley, San Diego.",
  },
  camps: {
    title: "Camps",
    description:
      "Full-day and half-day camp weeks that mix academics, arts, STEM and sport in Sorrento Valley, San Diego.",
  },
  // TODO confirm with owner: title, heading and description.
  martialArts: {
    title: "Kids Kung Fu and Wushu Classes in San Diego | HWGD Academy",
    heading: "Kids martial arts and kung fu",
    description: `Structured, age-appropriate training in ${WUSHU}, for kindergarten to grade 8 in Sorrento Valley, San Diego.`,
  },
  about: {
    title: "About",
    description:
      "Golden Dragon Afterschool (HWGD Academy) is an after-school, enrichment, camp and martial arts program in San Diego.",
  },
  tryAClass: {
    title: "Try a class",
    description:
      "Book a tour of Golden Dragon Afterschool in Sorrento Valley, San Diego, and set up a trial afternoon for your child.",
  },
  team: {
    title: "Our teachers",
    description:
      "Meet the teachers at Golden Dragon Afterschool (HWGD Academy) in Sorrento Valley, San Diego.",
  },
  contact: {
    title: "Contact",
    description:
      "Visit Golden Dragon Afterschool at 4040 Sorrento Valley Blvd, Suite C, San Diego, or call (858) 568-6542.",
  },
} as const;

export const nav = {
  label: "Main",
  brand: { label: business.shortName, href: "/" },
  // Root-relative so the anchors also work from the inner pages. `zh` rolls in on hover and sits
  // under each link in the phone menu. `preview` is the program card (programs.cards) the link's
  // hover panel shows.
  // confirm translations with client
  links: [
    { label: "After School", zh: "课后班", href: "/#afternoon", preview: 0 },
    { label: "Camps", zh: "夏令营", href: "/camps", preview: 1 },
    { label: "Martial Arts", zh: "武术", href: "/martial-arts", preview: 2 },
    { label: "Enrichment", zh: "兴趣班", href: "/#classes", preview: 3 },
    { label: "Visit", zh: "参观", href: "/#visit" },
  ],
  cta: { label: "Try a class", href: TOUR },
  menu: { open: "Menu", close: "Close" },
  /** The open-now chip, worked out from business.hours in the school's time zone. */
  status: {
    timeZone: "America/Los_Angeles",
    openPickup: "Open now, pickup until {time}",
    open: "Open now, until {time}",
    opens: "Opens {day} {time}",
    today: "today",
    tomorrow: "tomorrow",
  },
} as const satisfies {
  label: string;
  brand: Link;
  links: readonly (Link & { zh: string; preview?: number })[];
  cta: Link;
  menu: { open: string; close: string };
  status: Record<string, string>;
};

export const hero = {
  // The headline is the motto lockup (brandMotto).
  // TODO confirm with owner: the paragraph.
  body: "Martial arts builds confidence, discipline and strength. Homework help and enrichment build the rest. Every afternoon in Sorrento Valley.",
  primary: { label: "Try a class", href: TOUR },
  /** Scrolls to the afternoon clock. */
  secondary: { label: "See the afternoon", href: "#afternoon" },
  // TODO confirm with owner: the line under the buttons.
  note: "We pick up from school. No experience needed. Every family is welcome.",
} as const;

export type Direction = {
  readonly label: string;
  readonly line: string;
  /** The tile's place on desktop; the hero film itself becomes the upper-right tile. */
  readonly slot: "upper-left" | "lower-left" | "lower-right" | "circle";
  /** A muted loop in public/clips (no extension), or one of the films in lib/media.ts. */
  readonly media: { readonly clip: string; readonly position?: string } | { readonly film: "class" | "show" };
  /** The class index groups (classes.categories) this tile opens. */
  readonly groups: readonly string[];
};

/** "One foundation. Five directions.": the pinned scene after the hero. */
// TODO confirm with owner: the headline, the line and the five labels.
export const foundation = {
  headline: ["One foundation.", "Five directions."],
  /** The word the gold stroke paints under at the end of the scene. Must appear in `headline`. */
  highlight: "directions.",
  line: "Martial arts builds the base. Your child decides where it goes.",
  /** The hero film's tile. Not a link. */
  heroTile: { label: "Character", line: "Showing up, every day" },
  tiles: [
    { label: "Body", line: "Wushu and gymnastics", slot: "upper-left", media: { clip: "/clips/clip-movement" }, groups: ["Movement"] },
    { label: "Mind", line: "Homework, math and robotics", slot: "lower-left", media: { clip: "/clips/clip-homework" }, groups: ["STEM"] },
    { label: "Stage", line: "Performance and competition", slot: "lower-right", media: { film: "show" }, groups: ["Performance"] },
    { label: "Craft", line: "Art and Chinese", slot: "circle", media: { clip: "/clips/clip-art", position: "100% 50%" }, groups: ["Arts", "Language"] },
  ] as readonly Direction[],
} as const;

/** The three words shown one per arc in the preloader. The Chinese words are outlined SVGs. */
export const motto = [
  { word: "confidence", label: "CONFIDENCE" },
  { word: "discipline", label: "DISCIPLINE" },
  { word: "strength", label: "STRENGTH" },
] as const;

export type ValuePanel = {
  readonly word: (typeof motto)[number]["word"];
  /** The two characters, written stroke by stroke (content/hanzi.json). */
  readonly chinese: string;
  readonly english: string;
  readonly line: string;
};

/** The three words, under the founder in the teachers section. */
export const values = {
  // draft copy, confirm with client
  panels: [
    { word: "confidence", chinese: "自信", english: "Confidence", line: "Kids try something new here and find out they can do it." },
    { word: "discipline", chinese: "自律", english: "Discipline", line: "Homework first, practice every week, and small habits that stick." },
    { word: "strength", chinese: "自强", english: "Strength", line: "Strong bodies, steady minds, and friends to grow up with." },
  ] as readonly ValuePanel[],
} as const;

/** "18:00" to "6:00 PM". */
const clockLabel = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const statement = {
  ariaLabel: "What we do",
  kicker: "Every school day",
  /** Read whole by assistive tech; the reveal lights it word by word. */
  // TODO confirm with owner
  sentence:
    "We collect your child from school. Homework comes first. Then training, art, robotics or Chinese. They go home tired, proud and a little stronger.",
  /** A small photo opens inside the text after each of these words. Decorative: empty alt. */
  pills: [
    { after: "school.", src: "/img/row-pickup.jpg", position: "80% center" },
    { after: "Homework", src: "/img/row-homework.jpg", position: "center" },
  ],
  /** The closing phrase, painted with a brush stroke as the reveal ends. Must end `sentence`. */
  mark: "a little stronger.",
  /** Under the sentence once it has been read. `lead` is set bold. */
  facts: [
    { lead: "Pickup", rest: "from school" },
    { lead: "Homework", rest: "first" },
    { lead: "Home", rest: `by ${clockLabel(business.hours[0].closes)}` },
  ],
} as const;

export type AfternoonPart = {
  readonly title: string;
  readonly body: string;
  readonly photo: PhotoSlot;
  /** The red seal stamped on the stop's medallion in the dial: one character and what it stands for. */
  readonly seal: { readonly char: string; readonly meaning: string };
  /** A muted loop in public/clips (no extension), played in the dial while this stop is current. */
  readonly clip?: string;
};

export const afternoon = {
  title: "Four parts, every school day.",
  kicker: "A day at HWGD",
  /** The dial's last card, once 6:00 has passed. */
  // draft copy, confirm with client
  finale: {
    title: "That is a day at HWGD.",
    body: "Five stops, every school day, with the same people looking after your child.",
    tour: { label: "Book a tour", href: TOUR },
  },
  /** The clock runs from the first stop's time to the last. */
  // sample times, confirm with client
  times: ["14:30", "15:15", "16:15", "17:00", "18:00"],
  /** One stop per time, in order. */
  // Seal characters: confirm characters with client
  parts: [
    {
      title: "Pickup",
      seal: { char: "接", meaning: "Pickup" },
      body: "Our bus meets your child at school dismissal. Staff check every student in when they arrive.",
      photo: {
        src: "/img/row-pickup.jpg",
        alt: "A student with a staff member in an HWGD shirt",
        label: "Photo",
        shot: "The bus at the school gate, children climbing on",
        tone: "gold",
        position: "80% center",
        sizes: "(min-width: 700px) 44vw, 88vw",
      },
    },
    {
      title: "Homework",
      seal: { char: "学", meaning: "Homework" },
      clip: "/clips/clip-homework",
      body: "Grade-level homework help and tutoring come first, so evenings at home stay free.",
      photo: {
        src: "/img/row-homework.jpg",
        alt: "A girl reaching across a board game at a table beside a younger student",
        label: "Photo",
        shot: "Two students and a teacher over one workbook",
        tone: "sand",
        sizes: "(min-width: 700px) 44vw, 88vw",
      },
    },
    {
      title: "Enrichment",
      seal: { char: "艺", meaning: "Enrichment" },
      body: "Twelve classes to choose from, including Chinese, chess, robotics and acting. Most welcome beginners.",
      photo: {
        src: "/img/row-enrichment.jpg",
        alt: "Students running robots on a competition mat",
        label: "Photo",
        shot: "A class in session: chess boards or the robotics table",
        tone: "dusk",
        sizes: "(min-width: 700px) 44vw, 88vw",
      },
    },
    {
      title: "Movement",
      seal: { char: "武", meaning: "Movement" },
      clip: "/clips/clip-movement",
      body: "Martial arts, acrobatics, dance and conditioning, then parent pickup before 6:00 PM.",
      photo: {
        src: "/img/row-movement.jpg",
        alt: "Three girls in martial arts competition uniforms",
        label: "Photo",
        shot: "Martial arts floor, the whole line mid-form",
        tone: "clay",
        position: "center 25%",
        sizes: "(min-width: 700px) 44vw, 88vw",
      },
    },
    // draft copy, confirm with client. Stand-in photo: a still from the spare staff clip.
    {
      title: "Parent pickup",
      seal: { char: "归", meaning: "Home time" },
      clip: "/clips/clip-staff",
      body: "Parents collect their child by 6:00 PM, and staff sign every student out.",
      photo: {
        src: "/clips/clip-staff.jpg",
        alt: "A staff member in an HWGD shirt sitting with a student",
        label: "Photo",
        tone: "dusk",
        sizes: "(min-width: 700px) 44vw, 88vw",
      },
    },
  ] as readonly AfternoonPart[],
} as const;

export type Program = {
  readonly title: string;
  readonly body: string;
  readonly note: string;
  readonly link: Link;
  /**
   * A 3-second muted loop in public/clips, without extension: `${clip}.mp4` plays and `${clip}.jpg`
   * is its poster. Without a clip the stage shows `photo` with a slow zoom.
   */
  readonly clip?: string;
  readonly photo: PhotoSlot;
  /** Quick facts for the nav preview, taken from elsewhere on the site. Left out where there are none. */
  readonly facts?: readonly { readonly label: string; readonly value: string }[];
};

export const programs = {
  /** The nav's hover previews. */
  ariaLabel: "Programs",
  /** Seconds each program stays on the stage before the next, until the visitor picks one. */
  advance: 6,
  cards: [
    {
      title: "After School",
      body: "Daily bus pickup, homework help and enrichment for elementary and middle school students.",
      note: "Sample: rates to come from the school",
      link: { label: "Explore after school", href: "/after-school" },
      clip: "/clips/clip-homework",
      facts: [
        { label: "Students", value: "Elementary and middle school" },
        { label: "Hours", value: business.hours[0].label },
      ],
      photo: {
        src: "/img/col-afterschool.jpg",
        alt: "A girl working with modelling clay at a table with a teacher and a classmate",
        label: "Photo",
        tone: "sand",
        sizes: "(min-width: 1100px) 22vw, (min-width: 700px) 46vw, 92vw",
      },
    },
    {
      title: "Summer Camps",
      body: "Full-day and half-day weeks that mix academics, arts, STEM and sport, with multi-week discounts.",
      note: "Sample: 2027 dates to come",
      link: { label: "Explore camps", href: "/camps" },
      clip: "/clips/clip-play",
      photo: {
        src: "/img/col-camps.jpg",
        alt: "Children on a climbing wall",
        label: "Photo",
        tone: "gold",
        sizes: "(min-width: 1100px) 22vw, (min-width: 700px) 46vw, 92vw",
      },
    },
    {
      title: "Martial Arts",
      body: "Structured, age-appropriate training for kindergarten to grade 8, with a path to tournaments.",
      note: "Sample: schedule to come",
      link: { label: "Explore martial arts", href: "/martial-arts" },
      clip: "/clips/clip-movement",
      facts: [{ label: "Grades", value: "Kindergarten to grade 8" }],
      photo: {
        src: "/img/col-martial.jpg",
        alt: "Two children stretching in team uniforms",
        label: "Photo",
        tone: "dusk",
        position: "center 18%",
        sizes: "(min-width: 1100px) 22vw, (min-width: 700px) 46vw, 92vw",
      },
    },
    {
      title: "Twelve classes",
      body: "Languages, STEM, arts and performance. Children pick classes by interest, age and schedule.",
      note: "Sample: class times to come",
      link: { label: "See every class", href: "/#classes" },
      clip: "/clips/clip-science",
      facts: [
        { label: "Classes", value: "12" },
        { label: "Level", value: "Most welcome beginners" },
      ],
      photo: {
        src: "/img/col-enrichment.jpg",
        alt: "A girl playing chess",
        label: "Photo",
        tone: "clay",
        sizes: "(min-width: 1100px) 22vw, (min-width: 700px) 46vw, 92vw",
      },
    },
  ] as readonly Program[],
} as const;

export type ClassItem = {
  readonly name: string;
  /** The Chinese name: the marquee, and the class index's hover. Decorative duplication. */
  readonly zh: string;
  /** One of `classes.categories`: the index's filter chips are built from these. */
  readonly category: string;
  /** Where the row links: the class's program page. */
  readonly href: string;
  /** The class's photo. */
  readonly preview?: string;
  /** A muted loop in public/clips (no extension), shown in place of the photo where there is one. */
  readonly clip?: string;
  /** True while `preview` or `clip` is borrowed from another subject. */
  readonly standIn?: boolean;
};

export const classes = {
  ariaLabel: "Twelve classes",
  marqueeLabel: "Classes in English and Chinese",
  kicker: "Enrichment",
  /** The heading: the count, then the noun, then the rest. */
  title: { one: "class,", many: "classes,", rest: "one afternoon." },
  // TODO confirm with owner
  line: "Martial arts is the foundation. Everything else builds on it.",
  allLabel: "All",
  /** Filter chips, in order. Every item's category must be one of these. */
  categories: ["Language", "Strategy", "Arts", "Performance", "STEM", "Movement"],
  // Chinese names (`zh`): confirm translations with client.
  // Links: movement classes go to Martial Arts, the rest to Enrichment. Confirm with client.
  // Stand-ins (standIn: true) are borrowed photos and clips until each class has its own.
  items: [
    { name: "Chinese", zh: "中文", category: "Language", href: "/enrichment", preview: "/img/peek-chinese.jpg" },
    { name: "Language Arts", zh: "语言艺术", category: "Language", href: "/enrichment", preview: "/img/row-homework.jpg", standIn: true },
    { name: "Chess", zh: "国际象棋", category: "Strategy", href: "/enrichment", preview: "/img/peek-chess.jpg" },
    { name: "Creative Arts", zh: "创意美术", category: "Arts", href: "/enrichment", preview: "/img/peek-art.jpg", clip: "/clips/clip-art" },
    { name: "Acting", zh: "表演", category: "Performance", href: "/enrichment", preview: "/clips/clip-play.jpg", clip: "/clips/clip-play", standIn: true },
    { name: "Dance", zh: "舞蹈", category: "Performance", href: "/enrichment", preview: "/img/peek-dance.jpg" },
    { name: "First Lego League", zh: "乐高机器人", category: "STEM", href: "/enrichment", preview: "/img/peek-lego.jpg" },
    { name: "Science Studies", zh: "科学探究", category: "STEM", href: "/enrichment", preview: "/img/peek-science.jpg", clip: "/clips/clip-science" },
    { name: "Martial Art", zh: "武术", category: "Movement", href: "/martial-arts", preview: "/img/peek-martial.jpg" },
    { name: "Fitness", zh: "健身", category: "Movement", href: "/martial-arts", preview: "/img/peek-fitness.jpg" },
    { name: "Acrobatics", zh: "杂技", category: "Movement", href: "/martial-arts", preview: "/clips/clip-movement.jpg", clip: "/clips/clip-movement", standIn: true },
    { name: "Strength & Conditioning", zh: "力量与体能", category: "Movement", href: "/martial-arts", preview: "/img/peek-fitness.jpg", standIn: true },
  ] as readonly ClassItem[],
} as const;

export const notFound = {
  title: "Page not found",
  line: "This page flew off. The rest of the afternoon is still here.",
  home: { label: "Back to the homepage", href: "/" },
} as const;

/** The stage film band on the landing page, between the class index and the teachers. */
export const stageBand = {
  kicker: "On stage",
  title: "From the classroom to the",
  /** The word the brush stroke paints under. Must end the headline. */
  highlight: "stage.",
  link: { label: "See martial arts", href: "/martial-arts" },
} as const;

/** "Book a tour" text links after the clock and after the class index. */
export const nextStep = { label: "Book a tour", href: TOUR } as const;

/**
 * A line or a tile the owner still has to supply. In development it shows as an amber
 * placeholder; in production anything still unanswered is left out.
 */
export type Pending = { readonly todo: string };
export type MaybeText = string | Pending;
export const isPending = (t: MaybeText): t is Pending => typeof t !== "string";

/** The closing block: "Come see an afternoon." with the week chart and four tiles. */
export const visit = {
  id: "visit",
  kicker: ["Visit", "The best way to decide"],
  title: ["Come see", "an afternoon."],
  /** The word the brush stroke paints under. Must end `title`. */
  highlight: "afternoon.",
  // TODO confirm with owner: no experience needed, and taught in English.
  welcome: "No experience needed. Classes are taught in English. Every family is welcome.",
  body: "We collect your child from school, get homework done, and fill the rest of the afternoon with something worth staying for. Open every day until six.",
  primary: { label: "Try a class", href: TOUR },
  register: { label: "Register online", href: REGISTER },
  /** The week chart's scale, 9 AM to 6 PM. */
  scale: { from: "09:00", to: "18:00", ticks: ["9 AM", "NOON", "3 PM", "6 PM"] },
  closed: "Closed",
  tiles: [
    // TODO confirm with owner: the partner schools for pickup.
    { title: "School pickup", body: { todo: "We pick up from (list of partner schools)." }, link: { label: "Check your school", href: "/after-school" } },
    // TODO confirm with owner: the age or grade range.
    { title: "Ages", body: { todo: "Age or grade range" }, link: { label: "See classes by age", href: "/#classes" } },
    { title: "School breaks", body: "Full-day camps when school is out.", link: { label: "See camps", href: "/camps" } },
    // TODO confirm with owner: a starting price, or "ask for rates".
    { title: "Tuition", body: { todo: "Starting price, or ask for rates" }, link: { label: "Request tuition", href: TOUR } },
  ] as readonly { readonly title: string; readonly body: MaybeText; readonly link: Link }[],
} as const;

/**
 * What families say. Every review, name, rating and count must be real, taken from the Google
 * Business profile and approved by the owner. Never write one. Off until then: with `enabled`
 * false, or fewer than three reviews, or no rating, the section does not render at all.
 */
export const reviews = {
  enabled: false,
  kicker: ["Parents", "In their words"],
  title: "What families",
  highlight: "say.",
  /** The Google rating, e.g. 4.9, and the number of Google reviews. */
  rating: null as number | null,
  count: null as number | null,
  countLabel: "Google reviews",
  items: [] as readonly { readonly quote: string; readonly name: string; readonly detail: string }[],
} as const;

/** The questions block on the try-a-class page. */
export const questions = {
  id: "questions",
  kicker: ["Questions", "Before you visit"],
  title: "Good to",
  highlight: "know.",
  body: "If yours is not here, call us. A person answers.",
  items: [
    {
      q: "What time can I pick up?",
      a: "Any time before 6:00 PM, Monday to Saturday. We open at 9:00 AM on weekdays and 10:00 AM on Saturdays.",
    },
    // TODO confirm with owner
    { q: "Do you pick up from my child\u2019s school?", a: { todo: "List the schools and how pickup works." } },
    // TODO confirm with owner
    { q: "Is homework really finished before I arrive?", a: { todo: "How homework hour works and what happens if it is not finished." } },
    // TODO confirm with owner
    { q: "Does my child need martial arts experience?", a: { todo: "Beginner policy and how new students are placed." } },
    {
      q: "Can we try a class before enrolling?",
      a: "Yes. Book a tour and we will set up a trial afternoon so your child can meet the teachers and try a class.",
    },
    // TODO confirm with owner: camp dates and booking.
    { q: "What happens on school holidays?", a: { todo: "We run full-day camps during school breaks. Confirm dates and booking." } },
  ] as readonly { readonly q: string; readonly a: MaybeText }[],
} as const;

/** A link whose address the owner still has to supply: shown as a placeholder in development, left out in production. */
export type MaybeLink = { readonly label: string; readonly href: string | null; readonly small?: boolean };

export const footer = {
  /** The three red seals. The motto lockup sits under them. */
  seals: [
    { char: "信", label: "Confidence" },
    { char: "律", label: "Discipline" },
    { char: "强", label: "Strength" },
  ],
  columns: [
    {
      title: "Programs",
      links: [
        { label: "After School", href: "/after-school" },
        { label: "Camps", href: "/camps" },
        { label: "Martial Arts", href: "/martial-arts" },
        { label: "Enrichment", href: "/enrichment" },
        { label: "All classes", href: "/#classes" },
      ],
    },
    {
      title: "Families",
      links: [
        { label: "Book a tour", href: TOUR },
        { label: "Register", href: REGISTER, small: true },
        // TODO confirm with owner: the Parent Portal address.
        { label: "Parent Portal", href: null },
        { label: "Our teachers", href: "/team" },
        { label: "Questions", href: `${TOUR}#questions` },
      ],
    },
  ],
  findUs: "Find us",
  // TODO confirm with owner: the Instagram account.
  instagram: { label: "Instagram", href: null },
  copyright: "\u00a9 2026 HWGD Academy",
  // TODO confirm with owner: there is no privacy page yet.
  privacy: { label: "Privacy", href: null },
  top: "Back to top",
} as const;
