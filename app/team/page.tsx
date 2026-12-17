import type { Metadata } from "next";
import { ButtonLink } from "@/components/ButtonLink";
import { Entrances } from "@/components/Entrances";
import { Kicker } from "@/components/Kicker";
import { Founder } from "@/components/team/Founder";
import { TeamWall } from "@/components/team/TeamWall";
import { pages } from "@/content/site";
import { teamPage } from "@/content/team";

export const metadata: Metadata = { ...pages.team, alternates: { canonical: "/team" } };

/** The founder, then the whole team as a filterable wall with a bio drawer. */
export default function TeamPage() {
  return (
    <main className="px-gutter pb-[10vh] pt-[max(140px,18vh)]">
      <div data-reveal>
        <Kicker parts={teamPage.kicker} className="text-ink/70" />
      </div>
      <h1 data-reveal className="mt-[18px] text-[clamp(44px,8.2vw,150px)] tracking-[-.045em]">
        {teamPage.title}
      </h1>

      <section aria-label={pages.team.title} className="mt-[clamp(44px,8vh,90px)]">
        <Founder headingLevel={2} />
      </section>

      <section aria-label="The team" className="mt-[clamp(80px,14vh,150px)]">
        <TeamWall />
      </section>

      <div data-reveal className="mt-[clamp(40px,8vh,90px)] flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-mist px-[clamp(24px,4vw,56px)] py-[clamp(28px,5vh,48px)]">
        <p className="font-display text-[clamp(26px,3vw,44px)] font-medium leading-[1.05] tracking-[-.03em]">{teamPage.closing}</p>
        <ButtonLink link={teamPage.cta} />
      </div>
      <Entrances />
    </main>
  );
}
