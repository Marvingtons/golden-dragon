/**
 * The looping films, served straight from the media bucket (Cloudflare R2), never through the
 * Next.js image or video optimizer. Every media URL on the site comes from here: to move the
 * bucket (e.g. to a custom domain before launch), change NEXT_PUBLIC_MEDIA_BASE and nothing else.
 */
export const MEDIA_BASE = (
  process.env.NEXT_PUBLIC_MEDIA_BASE || "https://pub-0295657423354578a4f915e457b53f00.r2.dev"
).replace(/\/+$/, "");

/** For <link rel="preconnect">. */
export const MEDIA_ORIGIN = new URL(MEDIA_BASE).origin;

export type Film = {
  /** 1920x1080 VP9, tried first where WebM plays well. */
  readonly webm1080: string;
  /** 1920x1080 H.264, the fallback. */
  readonly mp41080: string;
  /** 1280x720 H.264, for Save-Data and slow connections. */
  readonly mp4720: string;
  /** 720x1280 vertical H.264, for portrait phones. */
  readonly mobile: string;
  readonly poster: string;
  readonly mobilePoster: string;
  /** object-position (and the poster's background-position) on landscape screens and on portrait phones. */
  readonly position: string;
  readonly positionMobile: string;
};

const film = (name: string, position = "50% 50%", positionMobile = "50% 50%"): Film => ({
  webm1080: `${MEDIA_BASE}/hwgd-${name}-1080.webm`,
  mp41080: `${MEDIA_BASE}/hwgd-${name}-1080.mp4`,
  mp4720: `${MEDIA_BASE}/hwgd-${name}-720.mp4`,
  mobile: `${MEDIA_BASE}/hwgd-${name}-mobile.mp4`,
  poster: `${MEDIA_BASE}/hwgd-${name}-poster.jpg`,
  mobilePoster: `${MEDIA_BASE}/hwgd-${name}-mobile-poster.jpg`,
  position,
  positionMobile,
});

export const FILMS = {
  /** The hero: a girl in a pink dress in golden light. 8.4s. */
  class: film("class"),
  /** The New Year stage performance. 8.9s. Framed high so the back row's raised arms stay in. */
  show: film("show", "50% 35%"),
} as const;

export type FilmName = keyof typeof FILMS;
