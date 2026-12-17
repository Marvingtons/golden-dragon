import { Lines } from "@/components/Lines";
import { Photo } from "@/components/Photo";
import { photoBand } from "@/content/site";

export function PhotoBand() {
  return (
    <section aria-label={photoBand.ariaLabel} className="px-edge">
      <div data-reveal data-cursor="view" className="relative grid h-[70vh] place-items-center wide:h-[78vh]">
        <Photo
          photo={photoBand.photo}
          className="absolute inset-0 rounded-frame"
          overlay={<div className="absolute inset-0 bg-paper/[.58]" />}
        />
        <h2 data-lines className="relative text-center text-[clamp(52px,9.5vw,172px)]">
          <Lines lines={photoBand.title} mask />
        </h2>
      </div>
    </section>
  );
}
