import type { Metadata } from "next";
import { Entrances } from "@/components/Entrances";
import { NextStep } from "@/components/NextStep";
import { Preloader } from "@/components/Preloader";
import { CircleWipe } from "@/components/gold/CircleWipe";
import { Afternoon } from "@/components/sections/Afternoon";
import { Classes } from "@/components/sections/Classes";
import { Closing } from "@/components/sections/Closing";
import { FoundationGrid } from "@/components/sections/FoundationGrid";
import { Hero } from "@/components/sections/Hero";
import { MeasureScenes } from "@/components/sections/MeasureScenes";
import { Reviews } from "@/components/sections/Reviews";
import { StageBand } from "@/components/sections/StageBand";
import { Statement } from "@/components/sections/Statement";
import { Teachers } from "@/components/sections/Teachers";
import { business, homeMeta } from "@/content/site";
import { localBusiness } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: { absolute: homeMeta.title },
  description: homeMeta.description,
  alternates: { canonical: "/" },
  // Replaces the layout's openGraph as a whole, so the shared fields are repeated.
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: business.alternateName,
    title: homeMeta.ogTitle,
    description: homeMeta.description,
  },
};

/**
 * The landing page, in order: the hero (class film) and its pinned five-tile scene, the statement
 * (which scrolls normally, a rest between the two pins), the afternoon clock (the second and last
 * pinned scene), the class marquee and index, the stage film band, the teachers, what families
 * say (only once real reviews exist), and the closing block. The footer is the layout's.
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
      <FoundationGrid />
      {/* The navy of the opening gives way to paper as a circle rising from the bottom. */}
      <CircleWipe under="bg-navy" over="bg-paper">
        <Statement />
      </CircleWipe>
      <div className="flex flex-col gap-[6vh]">
        <div>
          <Afternoon />
          <NextStep className="mt-[5vh]" />
        </div>
        <Classes />
        <StageBand />
        <Teachers />
        <Reviews />
        <Closing />
      </div>
      <Entrances />
      <MeasureScenes />
    </main>
  );
}
