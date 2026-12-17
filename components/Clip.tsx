"use client";

import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/motion";

type ClipProps = {
  /** Path in public/clips without extension: `${src}.mp4` plays, `${src}.jpg` is the poster. */
  src: string;
  className?: string;
  /**
   * Load and start the clip while it is still up to a screen away, so it is already playing when
   * it arrives. For the hero scene's tiles, which fly in from off screen.
   */
  eager?: boolean;
};

/**
 * A short muted loop. Shows its poster until it is on screen, then plays; pauses off screen, in a
 * hidden tab, and never plays under prefers-reduced-motion. Nothing is fetched until it plays,
 * unless it is `eager`.
 */
export function Clip({ src, className = "", eager = false }: ClipProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = matchMedia(MOTION);
    let seen = false;
    const sync = () => {
      if (seen && !document.hidden && motion.matches) {
        if (video.paused) void video.play().catch(() => undefined);
      } else if (!video.paused) {
        video.pause();
      }
    };
    // Transforms count: a tile parked off screen by the scroll scene stays paused, unless eager.
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: eager ? 0 : 0.05, rootMargin: eager ? "100% 100% 100% 100%" : "0px" },
    );
    io.observe(video);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      video.pause();
    };
  }, [eager]);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      muted
      playsInline
      loop
      preload={eager ? "auto" : "none"}
      poster={`${src}.jpg`}
      className={`size-full object-cover ${className}`}
    >
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
