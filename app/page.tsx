import type { Metadata } from "next";
import { Entrances } from "@/components/Entrances";
import { Preloader } from "@/components/Preloader";
import { BrighterGrid } from "@/components/sections/BrighterGrid";
import { CircleWipe } from "@/components/gold/CircleWipe";
import { Marquee } from "@/components/sections/Marquee";
import { Afternoon } from "@/components/sections/Afternoon";
import { Classes } from "@/components/sections/Classes";
import { FullPhoto } from "@/components/sections/FullPhoto";
import { Hero } from "@/components/sections/Hero";
import { MeasureScenes } from "@/components/sections/MeasureScenes";
import { Motto } from "@/components/sections/Motto";
import { Numbers } from "@/components/sections/Numbers";
import { PhotoBand } from "@/components/sections/PhotoBand";
import { Programs } from "@/components/sections/Programs";
import { Statement } from "@/components/sections/Statement";
import { Visit } from "@/components/sections/Visit";
import { homeMeta } from "@/content/site";
import { localBusiness } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: { absolute: homeMeta.title },
  description: homeMeta.description,
  alternates: { canonical: "/" },
};

/**
 * Two pinned scenes: the hero's "brighter" scene and the afternoon clock. Everything else is plain
 * blocks with one shared entrance.
 */
export default function HomePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness).replace(/</g, "\\u003c") }}
      />
      <Preloader />
      <Hero />
      <BrighterGrid />
      {/* The navy of the opening gives way to paper as a circle rising from the bottom. */}
      <CircleWipe under="bg-navy" over="bg-paper">
        <Statement />
      </CircleWipe>
      <div className="flex flex-col gap-[6vh] pb-edge">
        <FullPhoto />
        <Afternoon />
        <Numbers />
        <Programs />
        <Motto />
        <Marquee />
        <Classes />
        <PhotoBand />
        <Visit />
      </div>
      <Entrances />
      <MeasureScenes />
    </main>
  );
}
