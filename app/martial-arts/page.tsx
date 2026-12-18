import type { Metadata } from "next";
import { LoopVideo } from "@/components/media/LoopVideo";
import { pages } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: pages.martialArts.title },
  description: pages.martialArts.description,
  alternates: { canonical: "/martial-arts" },
};

/**
 * The show film full screen, with the title top left over its side scrim (the faces fill the
 * lower half). The rest of the page is still to come.
 */
export default function MartialArtsPage() {
  return (
    <main>
      <header data-dark className="relative h-[100svh] min-h-[560px] overflow-hidden bg-navy text-white">
        <LoopVideo film="show" priority scrim="band" className="absolute inset-0" />
        <div className="absolute inset-x-gutter top-[max(16vh,120px)]">
          <h1 className="max-w-[9em] text-[clamp(44px,8.2vw,150px)] tracking-[-.045em]">{pages.martialArts.heading}</h1>
          <p className="mt-5 max-w-[26em] text-[clamp(17px,1.4vw,20px)] font-medium leading-[1.45]">{pages.martialArts.description}</p>
        </div>
      </header>
    </main>
  );
}
