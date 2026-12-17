import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

/** A palette token from globals.css that still takes Tailwind's opacity modifier (bg-navy/60). */
const token = (name: string) => `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    // Grids open at `tablet`, signature sections switch to their desktop layout at `md`, the
    // statement pins from `wide`, nav links show from `nav`, and the program cards sit four in a
    // row from `desk`.
    screens: { tablet: "700px", md: "768px", wide: "801px", nav: "901px", desk: "1100px", xl: "1200px" },
    // The brand palette only (globals.css). No other colors.
    colors: {
      navy: { DEFAULT: token("navy"), deep: token("navy-deep"), soft: token("navy-soft") },
      paper: token("paper"),
      mist: token("mist"),
      ink: token("ink"),
      // Accents only: rings, underlines, small labels. Never a background, never body text.
      gold: { hi: token("gold-hi"), DEFAULT: token("gold"), lo: token("gold-lo") },
      // Primary buttons only.
      orange: token("orange"),
      // The open-now dot only.
      green: token("green"),
      white: token("white"),
      transparent: "transparent",
      current: "currentColor",
    },
    extend: {
      fontFamily: {
        display: ["var(--font-display)", '"Helvetica Neue"', "Arial", "sans-serif"],
        body: ["var(--font-body)", '"Helvetica Neue"', "Arial", "sans-serif"],
      },
      // How far color blocks, cards and photo frames sit in from the page edge.
      spacing: { edge: "max(12px, 1.5vw)", gutter: "var(--gutter)" },
      borderRadius: { block: "28px", frame: "24px", photo: "20px" },
      backgroundImage: {
        // Placeholder tones for photo slots without a src.
        "tone-light": "linear-gradient(155deg,var(--paper),var(--mist))",
        "tone-dark": "linear-gradient(155deg,var(--navy-soft),var(--navy-deep))",
      },
      transitionTimingFunction: { settle: "cubic-bezier(.2,.8,.2,1)", rise: "cubic-bezier(.2,.7,.2,1)", iris: "cubic-bezier(.7,0,.2,1)" },
    },
  },
  plugins: [
    // html.anim is set before first paint when motion is allowed (see lib/motion-boot.ts).
    plugin(({ addVariant }) => addVariant("anim", "html.anim &")),
  ],
};

export default config;
