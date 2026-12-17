"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { FILMS, type Film, type FilmName } from "@/lib/media";
import { ScrollTrigger } from "@/lib/motion";
import { onPreloaderDone } from "@/lib/preloader";

type LoopVideoProps = {
  film: FilmName;
  /** The hero: loads at once (under the preloader), preload="auto", and preloads its poster. */
  priority?: boolean;
  /** Positions and sizes the wrapper. Must set `relative` or `absolute`. */
  className?: string;
  /** Navy gradients over the film and under the text (globals.css). */
  scrim?: "hero" | "band" | "none";
  /**
   * The home hero: buffer under the preloader but hold the first frame, then play from 0:00 when
   * the preloader's wipe begins (lib/preloader.ts). No autoplay, and the watchdog stays quiet until then.
   */
  waitForPreloader?: boolean;
};

/** Portrait phones get the vertical film. Must match the poster swap in globals.css (.loop-film). */
const PHONE = "(max-width: 767px) and (orientation: portrait)";
const REDUCE = "(prefers-reduced-motion: reduce)";
const HOLD = "loopvideo:hold";
/** How long the film has to be fully out of view before it is paused, in ms. */
const AWAY_MS = 700;

/**
 * Pauses a film that is still in the viewport but covered (for example the show film once the
 * afternoon scene has closed it into the dial), and lets it play again. `el` is the LoopVideo
 * wrapper or an ancestor of it. The pause counts as the component's own, so the watchdog leaves it.
 */
export function holdFilm(el: Element | null | undefined, hold: boolean) {
  const box = el?.matches("[data-loop-video]") ? el : el?.querySelector("[data-loop-video]");
  box?.dispatchEvent(new CustomEvent<boolean>(HOLD, { detail: hold }));
}

type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * Which files to try, in order. WebKit (Safari, and every browser on iOS) gets H.264 only: its VP9
 * WebM support is recent, software-decoded on many devices, and less reliable at the loop point.
 */
function sources(f: Film): string[] {
  if (matchMedia(PHONE).matches) return [f.mobile];
  const c = (navigator as Navigator & { connection?: Connection }).connection;
  if (c?.saveData || /(^|-)(2g|3g)$/.test(c?.effectiveType ?? "")) return [f.mp4720];
  const ua = navigator.userAgent;
  const webkit = /AppleWebKit/.test(ua) && !/Chrome|Chromium|Android|Edg\//.test(ua);
  const webm = !webkit && document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
  return webm ? [f.webm1080, f.mp41080] : [f.mp41080];
}

/**
 * A silent film that loops for the life of the page. One <video> element, never unmounted or
 * re-keyed: animate the wrapper (or its parents) with transforms, opacity, clip-path or masks,
 * never the video, and never hide an ancestor with display or visibility.
 *
 * The poster is the wrapper's background (CSS, so it is right from the first paint on every
 * screen) and the video's poster, so no frame is ever blank. The source is picked once on mount,
 * and again only when a phone turns between portrait and landscape (keeping the time). Non-priority
 * films get no src until they are within 1.5 screens. Fully out of view for a moment, the film is
 * paused; a watchdog restarts it whenever something else pauses it. With reduced motion only the
 * poster shows. If playback is refused or fails, the poster stays: no button, no broken icon.
 */
export function LoopVideo({ film, priority = false, className = "", scrim = "none", waitForPreloader = false }: LoopVideoProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const f = FILMS[film];

  useEffect(() => {
    const video = ref.current;
    const box = wrap.current;
    if (!video || !box) return;

    // React does not reliably write the muted attribute, and Safari will not autoplay without it.
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute("muted", "");

    const reduce = matchMedia(REDUCE);
    const portrait = matchMedia("(orientation: portrait)");
    let live = true;
    /** Allowed to load: from the start for the hero, from 1.5 screens away for the rest. */
    let armed = priority;
    let urls: string[] = [];
    let at = 0;
    /** Within half a screen of the viewport. */
    let inView = true;
    /** Covered by a scene (holdFilm). */
    let held = false;
    /** The next pause event is ours (offscreen, held): the watchdog lets it be. */
    let ours = false;
    let away = 0;
    let waiting = 0;
    let settle = 0;
    /** False until the preloader's signal, for a film that waits for it. */
    let started = !waitForPreloader;

    const hasSrc = () => Boolean(video.getAttribute("src"));

    const pause = () => {
      if (video.paused) return;
      ours = true;
      video.pause();
    };

    const ensurePlaying = () => {
      if (!live || !started || !hasSrc() || reduce.matches || held || !inView || document.hidden) return;
      if (video.paused && !video.ended) void video.play().catch(() => undefined);
    };

    /** Sets the source if the right one is not already loaded. `time` keeps the place on a swap. */
    const load = (time: number | null) => {
      if (!armed || reduce.matches) return;
      const next = sources(f);
      if (hasSrc() && urls[0] === next[0]) return;
      urls = next;
      at = 0;
      video.poster = matchMedia(PHONE).matches ? f.mobilePoster : f.poster;
      if (time !== null) {
        video.addEventListener(
          "loadedmetadata",
          () => {
            if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = time % video.duration;
            ensurePlaying();
          },
          { once: true },
        );
      }
      video.src = urls[0] ?? "";
      ensurePlaying();
    };

    // A file that fails moves on to the next; when none is left the poster stays.
    const onError = () => {
      if (!hasSrc() || at + 1 >= urls.length) return;
      at += 1;
      video.src = urls[at] ?? "";
      ensurePlaying();
    };
    const onPause = () => {
      if (ours) {
        ours = false;
        return;
      }
      ensurePlaying();
    };
    // `autoPlay` can start a film the moment it is ready, even off screen or covered.
    const onPlay = () => {
      if (!started || !inView || held || reduce.matches) pause();
    };
    const onWaiting = () => {
      window.clearTimeout(waiting);
      waiting = window.setTimeout(ensurePlaying, 1500);
    };
    const onPlaying = () => {
      window.clearTimeout(waiting);
      // It has played: the gesture listeners for blocked autoplay are no longer needed.
      removeGesture();
    };
    // The loop safety net: some mobile browsers drop `loop` after a tab switch.
    const onEnded = () => {
      video.currentTime = 0;
      ensurePlaying();
    };
    const onVisible = () => {
      if (!document.hidden) ensurePlaying();
    };
    // Lenis drives the native scroll position, so this also hears it come to rest.
    const onScroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(ensurePlaying, 160);
    };
    // iOS Low Power Mode refuses autoplay; the first tap anywhere starts the film. Kept until the
    // film has played, so a tap while it is off screen does not use up the chance.
    const onGesture = () => ensurePlaying();
    const gesture = { capture: true, passive: true } as const;
    function removeGesture() {
      document.removeEventListener("touchstart", onGesture, gesture);
      document.removeEventListener("click", onGesture, gesture);
    }
    document.addEventListener("touchstart", onGesture, gesture);
    document.addEventListener("click", onGesture, gesture);

    const onHold = (e: Event) => {
      const next = Boolean((e as CustomEvent<boolean>).detail);
      if (next === held) return;
      held = next;
      if (held) pause();
      else ensurePlaying();
    };
    const onOrientation = () => {
      if (hasSrc()) load(video.currentTime);
    };
    const onMotionChange = () => {
      if (reduce.matches) pause();
      else if (hasSrc()) ensurePlaying();
      else load(null);
    };

    video.addEventListener("canplay", ensurePlaying);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("stalled", ensurePlaying);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("playing", onPlaying);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);
    box.addEventListener(HOLD, onHold);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", ensurePlaying);
    window.addEventListener("focus", ensurePlaying);
    window.addEventListener("scroll", onScroll, { passive: true });
    // A pin wraps its section once at setup and can move it again on refresh: play on.
    ScrollTrigger.addEventListener("refresh", ensurePlaying);
    portrait.addEventListener("change", onOrientation);
    reduce.addEventListener("change", onMotionChange);

    // Pause when fully out of view for a moment, resume as soon as any part is within half a
    // screen, so it is already moving when it scrolls in.
    const view = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(away);
        if (entry?.isIntersecting) {
          inView = true;
          ensurePlaying();
        } else {
          away = window.setTimeout(() => {
            inView = false;
            pause();
          }, AWAY_MS);
        }
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    view.observe(box);

    // Non-priority films: no src until they are within 1.5 screens.
    let near: IntersectionObserver | null = null;
    if (priority) {
      load(null);
    } else {
      near = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          near?.disconnect();
          near = null;
          armed = true;
          load(null);
        },
        { rootMargin: "150% 0px 150% 0px" },
      );
      near.observe(box);
    }

    // The film waits on its first frame, then starts from the top.
    const offStart = waitForPreloader
      ? onPreloaderDone(() => {
          started = true;
          if (hasSrc()) video.currentTime = 0;
          ensurePlaying();
        })
      : () => undefined;

    return () => {
      live = false;
      offStart();
      window.clearTimeout(away);
      window.clearTimeout(waiting);
      window.clearTimeout(settle);
      view.disconnect();
      near?.disconnect();
      removeGesture();
      video.removeEventListener("canplay", ensurePlaying);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("stalled", ensurePlaying);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
      box.removeEventListener(HOLD, onHold);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", ensurePlaying);
      window.removeEventListener("focus", ensurePlaying);
      window.removeEventListener("scroll", onScroll);
      ScrollTrigger.removeEventListener("refresh", ensurePlaying);
      portrait.removeEventListener("change", onOrientation);
      reduce.removeEventListener("change", onMotionChange);
    };
  }, [f, priority, waitForPreloader]);

  const vars = {
    "--poster": `url("${f.poster}")`,
    "--poster-m": `url("${f.mobilePoster}")`,
    "--pos": f.position,
    "--pos-m": f.positionMobile,
  } as CSSProperties;

  return (
    <div ref={wrap} data-loop-video className={`loop-film overflow-hidden ${className}`} style={vars}>
      {priority && (
        <>
          <link rel="preload" as="image" href={f.poster} media="(min-width: 768px), (orientation: landscape)" />
          <link rel="preload" as="image" href={f.mobilePoster} media={PHONE} />
        </>
      )}
      <video
        ref={ref}
        autoPlay={!waitForPreloader}
        muted
        loop
        playsInline
        preload={priority ? "auto" : "metadata"}
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 size-full object-cover"
      />
      {scrim !== "none" && (
        <div data-scrim aria-hidden="true" className={`film-scrim-${scrim} pointer-events-none absolute inset-0`} />
      )}
    </div>
  );
}
