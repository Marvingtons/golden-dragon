import type { ReactNode } from "react";
import { Block } from "@/components/Block";
import { ButtonLink } from "@/components/ButtonLink";
import { Lines } from "@/components/Lines";
import { business, visit } from "@/content/site";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <span className="mb-1 block text-[15px] font-semibold">{label}</span>
      {children}
    </div>
  );
}

export function Visit() {
  return (
    <Block tone="deep" id="visit">
      <h2 data-lines className="text-[clamp(44px,7.2vw,130px)]">
        <Lines lines={visit.title} mask />
      </h2>
      <div className="mt-[5vh] flex flex-wrap gap-4">
        <ButtonLink link={visit.tour} />
        <ButtonLink link={visit.register} tone="ghost" />
      </div>
      <div className="mt-[8vh] grid gap-8 text-[clamp(16px,1.15vw,19px)] tablet:grid-cols-3">
        <Fact label={visit.where.label}>
          <Lines lines={visit.where.lines} />
        </Fact>
        <Fact label={visit.call.label}>
          <a href={business.phoneHref} className="-my-2 inline-block py-2 no-underline">
            {business.phone}
          </a>
        </Fact>
        <Fact label={visit.open.label}>
          <Lines lines={visit.open.lines} />
        </Fact>
      </div>
    </Block>
  );
}
