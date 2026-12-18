"use client";

import { useEffect, useRef } from "react";
import { MOTION, PIN, ScrollTrigger } from "@/lib/motion";
import { onPreloaderDone } from "@/lib/preloader";

type ClipProps = {
  /** The MP4 and its poster. */
  src: string;
  poster: string;
  /** CSS object-position. */
  position?: string;
  className?: string;
  /**
   * For the hero scene's tiles, which fly in from off screen: the clip loads, and its poster is
   * decoded, as soon as the hero is on screen (the preloader's exit), and it plays for as long as
   * the scene ([data-scene-root]) is in view, so nothing is left to do when the scene begins.
   * Only where the pinned scene runs: elsewhere nothing is fetched.
   */
  eager?: boolean;
};

/**
 * A short muted loop. Shows its poster until it is on screen, then plays; pauses off screen, in a
 * hidden tab, and never plays under prefers-reduced-motion. Nothing is fetched until it plays,
 * unless it is `eager`.
 */
export function Clip({ src, poster, position, className = "", eager = false }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const allowed = matchMedia(eager ? PIN : MOTION);
    let seen = false;
    /** An eager clip waits for the preloader's exit. */
    let open = !eager;
    const sync = () => {
      if (!open) return;
      if (eager && allowed.matches && video.preload !== "auto") {
        video.preload = "auto";
        video.load();
        const img = new Image();
        img.src = poster;
        void img.decode().catch(() => undefined);
      }
      if (seen && !document.hidden && allowed.matches) {
        if (video.paused) void video.play().catch(() => undefined);
      } else if (!video.paused) {
        video.pause();
      }
    };
    const off = eager
      ? onPreloaderDone(() => {
          open = true;
          sync();
        })
      : () => undefined;
    // An eager tile parked off screen is clipped by the scene, so the scene itself is watched.
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: eager ? 0 : 0.05 },
    );
    io.observe((eager && video.closest("[data-scene-root]")) || video);
    document.addEventListener("visibilitychange", sync);
    allowed.addEventListener("change", sync);
    // A pin moves its section in the document when it is measured, which pauses the videos in it.
    if (eager) ScrollTrigger.addEventListener("refresh", sync);
    return () => {
      off();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      allowed.removeEventListener("change", sync);
      if (eager) ScrollTrigger.removeEventListener("refresh", sync);
      video.pause();
    };
  }, [eager, poster]);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      tabIndex={-1}
      muted
      playsInline
      loop
      preload="none"
      poster={poster}
      className={`absolute inset-0 size-full object-cover ${className}`}
      style={position ? { objectPosition: position } : undefined}
    >
      <source src={src} type="video/mp4" />
    </video>
  );
}
