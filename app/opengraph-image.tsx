import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { BRUSH_UNDERLINES } from "@/components/brand/brush";
import { LINE1, LINE2, LINE3, MARK } from "@/components/brand/logo-paths";
import { brandMotto, homeMeta } from "@/content/site";

/**
 * The social preview: the motto over the white full logo on the brand navy. Built at build time.
 * The image renderer cannot use components/brand/Motto.tsx (no CSS classes, no web fonts), so the
 * lockup is laid out again here from the same content. The font is the site's display face, weight
 * 500, basic Latin only (assets/).
 */
export const alt = homeMeta.ogImageAlt;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const font = await readFile(join(process.cwd(), "assets/bricolage-grotesque-500.ttf"));
  const lead = brandMotto.line.slice(0, -brandMotto.highlight.length).trim();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "76px 80px 64px", background: "#14203B", color: "#ffffff", fontFamily: "Bricolage" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 148, lineHeight: 1, letterSpacing: "-0.045em" }}>
            <span>{lead}</span>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 36 }}>
              <span>{brandMotto.highlight}</span>
              <svg width="490" height="40" viewBox="0 0 600 48" style={{ marginTop: 2 }}>
                <path d={BRUSH_UNDERLINES[0]} fill="#fdbd33" />
              </svg>
            </div>
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 40, letterSpacing: "-0.01em" }}>{brandMotto.support}</div>
        </div>
        <svg width="448" height="147" viewBox="0 0 512 168" fill="#ffffff" style={{ marginLeft: -30 }}>
          {MARK.map((d, i) => (
            <path key={`m${i}`} d={d} fillRule="evenodd" />
          ))}
          {[...LINE1, ...LINE2, ...LINE3].map((d, i) => (
            <path key={`l${i}`} d={d} />
          ))}
        </svg>
      </div>
    ),
    { ...size, fonts: [{ name: "Bricolage", data: font, weight: 500, style: "normal" }] },
  );
}
