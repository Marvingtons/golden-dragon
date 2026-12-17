import { Lines } from "@/components/Lines";
import { Photo } from "@/components/Photo";
import { fullPhoto } from "@/content/site";

export function FullPhoto() {
  return (
    <section aria-label={fullPhoto.ariaLabel} className="px-edge">
      <div data-reveal data-cursor="view" className="relative h-[80vh]">
        <Photo
          photo={fullPhoto.photo}
          className="absolute inset-0 rounded-frame"
          overlay={
            <div className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--navy)_90%,transparent),color-mix(in_srgb,var(--navy)_55%,transparent)_38%,color-mix(in_srgb,var(--navy)_0%,transparent)_78%)]" />
          }
        />
        <h2 data-lines className="absolute inset-x-5 bottom-[6vh] text-[clamp(36px,5.8vw,104px)] text-white tablet:inset-x-[4.5vw]">
          <Lines lines={fullPhoto.title} mask />
        </h2>
      </div>
    </section>
  );
}
