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

/** Set NEXT_PUBLIC_SITE_URL to the live origin for absolute URLs in metadata and JSON-LD. */
export const siteUrl: string | undefined = process.env.NEXT_PUBLIC_SITE_URL || undefined;

export const homeMeta = {
  title: "Golden Dragon Afterschool | After school, enrichment, camps and martial arts in San Diego",
  titleTemplate: "%s | Golden Dragon Afterschool",
  description:
    "School pickup, homework help, enrichment and martial arts in Sorrento Valley, San Diego, until 6:00 PM.",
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
  martialArts: {
    title: "Martial Arts",
    description:
      "Structured, age-appropriate martial arts training for kindergarten to grade 8 in Sorrento Valley, San Diego.",
  },
  about: {
    title: "About",
    description:
      "Golden Dragon Afterschool (HWGD Academy) is an after-school, enrichment, camp and martial arts program in San Diego.",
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
    { label: "Camps", zh: "夏令营", href: "/#programs", preview: 1 },
    { label: "Martial Arts", zh: "武术", href: "/#programs", preview: 2 },
    { label: "Enrichment", zh: "兴趣班", href: "/#classes", preview: 3 },
    { label: "Visit", zh: "参观", href: "/#visit" },
  ],
  cta: { label: "Register", href: REGISTER },
  tour: { label: "Book a tour", href: "/#visit" },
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
  tour: Link;
  menu: { open: string; close: string };
  status: Record<string, string>;
};

export const hero = {
  headline: ["Busy, safe", "and happy."],
  /** The word the gold stroke underlines on load. Must appear in `headline`. */
  highlight: "happy.",
  body: "School pickup, homework help, enrichment and martial arts in Sorrento Valley, until 6:00 PM.",
  /** The primary button under the headline. */
  tour: { label: "Book a tour", href: "#visit" },
  reveal: ["After school,", "brighter."],
  /** The word the gold arc draws under at the end of the scene. Must appear in `reveal`. */
  revealHighlight: "brighter.",
  /**
   * The four clip tiles that fly in around the reveal headline. `slot` is the tile's place on
   * desktop; the hero photo itself becomes the upper-right tile.
   */
  tiles: [
    { label: "Homework", clip: "/clips/clip-homework", slot: "upper-left" },
    { label: "Science", clip: "/clips/clip-science", slot: "lower-left" },
    { label: "Art", clip: "/clips/clip-art", slot: "lower-right" },
    { label: "Movement", clip: "/clips/clip-movement", slot: "circle" },
  ],
  photo: {
    src: "/img/hero-4k.jpg",
    alt: "A smiling girl in a pink dress raises her hand while classmates stand beside her in the studio",
    label: "Opening photo",
    tone: "dusk",
    position: "center 30%",
    // A cover-fit photo is as wide as the taller side demands, so tall screens are sized by height.
    sizes: "(max-aspect-ratio: 3/2) 150vh, 100vw",
    priority: true,
  } as PhotoSlot,
} as const;

/** The motto shown one word per arc in the preloader, and as the motto section's panels. The Chinese words are outlined SVGs. */
export const motto = [
  { word: "confidence", label: "CONFIDENCE" },
  { word: "discipline", label: "DISCIPLINE" },
  { word: "strength", label: "STRENGTH" },
] as const;

export type ValuePanel = {
  readonly word: (typeof motto)[number]["word"];
  /** The Chinese word, for screen readers. The visible one is an outline from components/brand/paths.ts. */
  readonly chinese: string;
  readonly english: string;
  readonly line: string;
  readonly photo: PhotoSlot;
};

/** The motto section after the programs: one panel per value. */
export const values = {
  ariaLabel: "Our motto",
  // draft copy, confirm with client
  panels: [
    {
      word: "confidence",
      chinese: "自信",
      english: "Confidence",
      line: "Kids try something new here and find out they can do it.",
      photo: {
        src: "/img/pair-art.jpg",
        alt: "Two children holding up the paintings they made",
        label: "Photo",
        tone: "dusk",
        position: "center 30%",
        sizes: "(min-width: 768px) 30vw, 70vw",
      },
    },
    {
      word: "discipline",
      chinese: "自律",
      english: "Discipline",
      line: "Homework first, practice every week, and small habits that stick.",
      photo: {
        src: "/img/peek-martial.jpg",
        alt: "A student in a wushu uniform holding a low stance",
        label: "Photo",
        tone: "dusk",
        position: "center 35%",
        sizes: "(min-width: 768px) 30vw, 70vw",
      },
    },
    {
      word: "strength",
      chinese: "自强",
      english: "Strength",
      line: "Strong bodies, steady minds, and friends to grow up with.",
      photo: {
        src: "/img/peek-fitness.jpg",
        alt: "Two children in team uniforms stretching side by side",
        label: "Photo",
        tone: "dusk",
        position: "center 25%",
        sizes: "(min-width: 768px) 30vw, 70vw",
      },
    },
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
  /** One sentence. Read whole by assistive tech; the reveal lights it word by word. */
  sentence:
    "We collect your child from school, finish the homework and fill what is left with things worth talking about at dinner.",
  /** A small photo opens inside the sentence after each of these words. Decorative: empty alt. */
  pills: [
    { after: "school,", src: "/img/row-pickup.jpg", position: "80% center" },
    { after: "homework", src: "/img/row-homework.jpg", position: "center" },
  ],
  /** The closing phrase, painted with a brush stroke as the reveal ends. Must end `sentence`. */
  mark: "talking about at dinner.",
  /** Under the sentence once it has been read. `lead` is set bold. */
  facts: [
    { lead: "Pickup", rest: "from school" },
    { lead: "Homework", rest: "first" },
    { lead: "Home", rest: `by ${clockLabel(business.hours[0].closes)}` },
  ],
} as const;

export const fullPhoto = {
  ariaLabel: "Photograph",
  kicker: "Sorrento Valley",
  title: ["Where the afternoon", "happens."],
  photo: {
    src: "/img/full.jpg",
    alt: "Children in red costumes performing on stage",
    label: "Full-screen photo",
    shot: "Wide shot of the main room in full swing, late afternoon light",
    tone: "dusk",
    // Anchored low and a little left, so the faces stay above the headline at the bottom left.
    position: "40% 100%",
    sizes: "100vw",
  } as PhotoSlot,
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
    tour: { label: "Book a tour", href: "#visit" },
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
        alt: "Three girls in wushu competition uniforms",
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

export const numbers = {
  ariaLabel: "In numbers",
  items: [
    { label: "Students enrolled", value: "200+" },
    { label: "Enrichment classes", value: "12" },
    { label: "Pickup, Monday to Friday", value: "6:00 pm" },
  ] as readonly { readonly label: string; readonly value: string }[],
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
  ariaLabel: "Programs",
  /** Seconds each program stays on the stage before the next, until the visitor picks one. */
  advance: 6,
  cards: [
    {
      title: "After School",
      body: "Daily bus pickup, homework help and enrichment for elementary and middle school students.",
      note: "Sample: rates to come from the school",
      link: { label: "Explore after school", href: "#visit" },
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
      link: { label: "Explore camps", href: "#visit" },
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
      link: { label: "Explore martial arts", href: "#visit" },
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
      link: { label: "See every class", href: "#classes" },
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

export const photoBand = {
  ariaLabel: "Photograph",
  title: ["Every day", "until six."],
  photo: {
    src: "/img/band.jpg",
    alt: "The art room with student paintings on display",
    label: "Full-width photo",
    shot: "Parents arriving at pickup, warm evening light through the door",
    tone: "gold",
    sizes: "(max-aspect-ratio: 6/5) 120vh, 97vw",
  } as PhotoSlot,
} as const;

export const notFound = {
  title: "Page not found",
  line: "This page flew off. The rest of the afternoon is still here.",
  home: { label: "Back to the homepage", href: "/" },
} as const;

export const visit = {
  title: ["Come see", "an afternoon."],
  tour: { label: "Book a tour", href: "#visit" },
  register: { label: "Register online", href: REGISTER },
  where: {
    label: "Where",
    lines: [business.street, `${business.city}, ${business.region} ${business.postalCode}`],
  },
  call: { label: "Call" },
  open: { label: "Open", lines: business.hours.map((h) => h.label) },
  footer: {
    name: business.name,
    note: "Concept demo. Rates and class times are placeholders.",
  },
} as const;
