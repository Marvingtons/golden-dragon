import Image from "next/image";
import { useId } from "react";
import { MARK } from "@/components/brand/paths";
import { DIAL_RING, SEAL_GLYPHS } from "@/components/brand/dial";
import { Logo } from "@/components/brand/Logo";
import { GoldGradient } from "@/components/gold/GoldGradient";
import { afternoon, type AfternoonPart } from "@/content/site";

/** "14:30" to minutes after midnight. */
export const toMinutes = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return h * 60 + m;
};
/** Minutes after midnight to "2:30 PM". */
export const timeLabel = (min: number) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const STOPS = afternoon.times.map(toMinutes);
export const PARTS: readonly AfternoonPart[] = afternoon.parts.slice(0, STOPS.length);
export const FIRST = STOPS[0] ?? 0;
export const LAST = STOPS[STOPS.length - 1] ?? FIRST;
/** Where along the afternoon a time falls, 0 to 1. */
export const fraction = (min: number) => (min - FIRST) / Math.max(1, LAST - FIRST);

/** The dial runs 300 degrees clockwise from 1 o'clock (-60 degrees, 0 is 3 o'clock), open at the top. */
export const A0 = -60;
export const SWEEP = 300;
/** A time's angle on the dial, in degrees. */
export const angle = (min: number) => A0 + fraction(min) * SWEEP;

/**
 * The dial's box is 2.4 ring radii wide (the ring's 240 box with its radius of 100); everything
 * in it is placed in percentages of the box, so the same dial works at any size. The center disc
 * is 68% of the ring's radius, medallions 34%.
 */
const RING = 100 / 2.4; // ring radius, % of the box
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  // Rounded, so the server's and the browser's numbers match exactly.
  const round = (v: number) => Math.round(v * 1000) / 1000;
  return { x: round(50 + r * Math.cos(a)), y: round(50 + r * Math.sin(a)) };
};

/** The mask's dash offset with the ring painted to fraction `f` of the afternoon. */
export const paintOffset = (f: number) => 1 - (f * SWEEP + 3) / 360;

/** A red seal with one character, for the medallions and the cards. */
export function Seal({ part, className = "" }: { part: AfternoonPart; className?: string }) {
  return (
    <span className={`seal ${className}`}>
      <svg aria-hidden="true" viewBox="0 0 100 100">
        <path d={SEAL_GLYPHS[part.seal.char]} />
      </svg>
    </span>
  );
}

/** The photo or clip a stop shows in the dial's center. */
function DiscMedia({ part }: { part: AfternoonPart }) {
  if (part.clip)
    return (
      <video
        data-clip
        aria-hidden="true"
        muted
        playsInline
        loop
        preload="none"
        poster={`${part.clip}.jpg`}
        className="absolute inset-0 size-full object-cover"
      >
        <source src={`${part.clip}.mp4`} type="video/mp4" />
      </video>
    );
  if (!part.photo.src) return null;
  return (
    <Image
      src={part.photo.src}
      alt=""
      fill
      sizes="(max-width: 820px) 50vw, 30vw"
      className="object-cover"
      style={{ objectPosition: part.photo.position ?? "center" }}
    />
  );
}

type DialProps = {
  /** Positions and sizes the square box. */
  className?: string;
  /** Called with a stop's index when its medallion is pressed. Without it the medallions are pictures. */
  onPick?: (i: number) => void;
};

/**
 * The afternoon dial: a brushed gold ring running 300 degrees from 1 o'clock to 11 o'clock, the
 * graduation cap in the opening at the top, a photo medallion at each stop's time with a red seal,
 * and a center disc. Rendered finished: ring painted, every seal stamped, the HWGD mark in the
 * disc. The scroll scene sets its starting state and drives it from there.
 */
export function Dial({ className = "", onPick }: DialProps) {
  const id = useId().replace(/:/g, "");
  const gradient = `dial-g-${id}`;
  const mask = `dial-m-${id}`;

  return (
    <div data-dial className={`dial ${className}`}>
      <svg data-ring aria-hidden="true" viewBox="0 0 240 240" className="absolute inset-0 size-full overflow-visible">
        <defs>
          <GoldGradient id={gradient} mid={0.55} diagonal />
          <mask id={mask} maskUnits="userSpaceOnUse" x="-20" y="-20" width="280" height="280">
            {/* Starts 3 degrees before the first arc, so the brush's landing is covered. */}
            <circle
              data-paint
              cx="120"
              cy="120"
              r="100"
              fill="none"
              stroke="#fff"
              strokeWidth="38"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={paintOffset(1)}
              transform={`rotate(${A0 - 3} 120 120)`}
            />
          </mask>
        </defs>
        <g fill="#fff" opacity="0.1">
          {DIAL_RING.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g fill={`url(#${gradient})`} mask={`url(#${mask})`}>
          {DIAL_RING.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      </svg>

      {/* The glowing tip on the painted ring's leading end: turned about the center. */}
      <div data-tip-arm aria-hidden="true" className="dial-arm">
        <span className="dial-tip" />
      </div>

      <div data-disc aria-hidden="true" className="dial-disc">
        {PARTS.map((part, i) => {
          const o = at(angle(STOPS[i] ?? FIRST), 50);
          return (
            <div
              key={part.title}
              data-layer
              className="dial-layer"
              style={{ ["--ox" as string]: `${o.x}%`, ["--oy" as string]: `${o.y}%` }}
            >
              <div data-layer-media className="absolute inset-0">
                <DiscMedia part={part} />
              </div>
            </div>
          );
        })}
        <div data-fin className="dial-fin">
          <Logo variant="mark" tone="white" className="w-[66%]" />
        </div>
      </div>

      <div data-cap aria-hidden="true" className="dial-cap">
        <svg viewBox="32 41 75 56" fill="#fff" className="block h-auto w-full">
          <path d={MARK[0]} />
        </svg>
      </div>

      {PARTS.map((part, i) => {
        const min = STOPS[i] ?? FIRST;
        const p = at(angle(min), RING);
        const time = timeLabel(min);
        const inner = (
          <>
            <span className="med-photo med-dim">
              {part.photo.src && <Image src={part.photo.src} alt="" fill sizes="120px" className="object-cover" style={{ objectPosition: part.photo.position ?? "center" }} />}
            </span>
            <span className="med-photo med-color">
              {part.photo.src && <Image src={part.photo.src} alt="" fill sizes="120px" className="object-cover" style={{ objectPosition: part.photo.position ?? "center" }} />}
            </span>
            <span className="med-ring med-gold" />
            <span className="med-ring med-white" />
            <Seal part={part} className="med-seal" />
            <span aria-hidden="true" className="med-lab">
              {time.replace(" PM", "").replace(" AM", "")} {part.title}
            </span>
          </>
        );
        const style = { left: `${p.x}%`, top: `${p.y}%` };
        return onPick ? (
          <button
            key={part.title}
            type="button"
            data-med
            data-state="got"
            aria-label={`Go to ${time}, ${part.title}`}
            className="med"
            style={style}
            onClick={() => onPick(i)}
          >
            {inner}
          </button>
        ) : (
          <span key={part.title} data-med data-state="got" aria-hidden="true" className="med" style={style}>
            {inner}
          </span>
        );
      })}
    </div>
  );
}
