import Image from "next/image";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { PhotoSlot, Tone } from "@/content/site";

const tones: Record<Tone, string> = {
  sand: "bg-tone-light text-ink",
  dusk: "bg-tone-dark text-white",
  gold: "bg-tone-light text-ink",
  clay: "bg-tone-dark text-white",
};

type PhotoProps = Omit<ComponentPropsWithoutRef<"div">, "children"> & {
  photo: PhotoSlot;
  /** Positions and sizes the frame. Must set `relative` or `absolute`. */
  className: string;
  /** Gradient or veil drawn over the photo, inside its mask. */
  overlay?: ReactNode;
};

/** A photo frame. Without a src it shows the gradient placeholder and the shot to take. */
export function Photo({ photo, className, overlay, ...frame }: PhotoProps) {
  if (photo.src) {
    return (
      <div {...frame} className={`overflow-hidden ${className}`}>
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          sizes={photo.sizes}
          priority={photo.priority}
          className="object-cover"
          style={{ objectPosition: photo.position ?? "center" }}
        />
        {overlay}
      </div>
    );
  }

  return (
    <div
      {...frame}
      role="img"
      aria-label={photo.alt}
      className={`grain flex items-end justify-between gap-6 overflow-hidden px-6 py-5 ${tones[photo.tone]} ${className}`}
    >
      <span className="lab relative">{photo.label}</span>
      {photo.shot && (
        <span className="relative max-w-[24ch] text-right leading-[1.25]">{photo.shot}</span>
      )}
      {overlay}
    </div>
  );
}
