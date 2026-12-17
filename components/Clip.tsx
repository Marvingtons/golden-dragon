"use client";

import { useEffect, useRef } from "react";
import { MOTION } from "@/lib/motion";

type ClipProps = {
  /** Path in public/clips without extension: `${src}.mp4` plays, `${src}.jpg` is the poster. */
  src: string;
  className?: string;
};

/**
 * A short muted loop. Shows its poster until it is on screen, then plays; pauses off screen, in a
 * hidden tab, and never plays under prefers-reduced-motion. Nothing is fetched until it plays.
 */
export function Clip({ src, className = "" }: ClipProps) {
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
    // Transforms count: a tile parked off screen by the scroll scene stays paused.
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = Boolean(entry?.isIntersecting);
        sync();
      },
      { threshold: 0.05 },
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
  }, []);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      muted
      playsInline
      loop
      preload="none"
      poster={`${src}.jpg`}
      className={`size-full object-cover ${className}`}
    >
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
