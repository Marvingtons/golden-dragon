import { ImageResponse } from "next/og";
import { LINE1, LINE2, LINE3, MARK } from "@/components/brand/logo-paths";

/** The social preview: the white full logo on the brand navy. Built at build time. */
export const alt = "HWGD Academy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#14203B" }}>
        <svg width="780" height="256" viewBox="0 0 512 168" fill="#ffffff">
          {MARK.map((d, i) => (
            <path key={`m${i}`} d={d} fillRule="evenodd" />
          ))}
          {[...LINE1, ...LINE2, ...LINE3].map((d, i) => (
            <path key={`l${i}`} d={d} />
          ))}
        </svg>
      </div>
    ),
    size,
  );
}
