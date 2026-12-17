import { Block } from "@/components/Block";
import { CountUp } from "@/components/CountUp";
import { numbers } from "@/content/site";

export function Numbers() {
  return (
    <Block tone="mist" ariaLabel={numbers.ariaLabel}>
      <div data-reveal-group className="grid gap-4 tablet:grid-cols-3 tablet:gap-edge">
        {numbers.items.map((item) => (
          <div
            key={item.label}
            data-reveal
            className="rounded-block bg-paper px-5 py-8 desk:px-8 desk:py-10"
          >
            <b className="mb-3 block whitespace-nowrap font-display text-[clamp(44px,6vw,112px)] font-medium leading-none tracking-[-.05em]">
              <CountUp value={item.value} />
            </b>
            <span className="text-[clamp(16px,1.15vw,19px)] font-medium">{item.label}</span>
          </div>
        ))}
      </div>
    </Block>
  );
}
