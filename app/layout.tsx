import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { SmoothScroll } from "@/components/SmoothScroll";
import { business, homeMeta, siteUrl } from "@/content/site";
import { MEDIA_ORIGIN } from "@/lib/media";
import { motionBoot } from "@/lib/motion-boot";
import "./globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-display",
});
const body = Instrument_Sans({ subsets: ["latin"], display: "swap", variable: "--font-body" });

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: homeMeta.title, template: homeMeta.titleTemplate },
  description: homeMeta.description,
  applicationName: business.alternateName,
  openGraph: { type: "website", locale: "en_US", siteName: business.alternateName },
  // The app icon: the cap and H on a navy rounded square (public/brand).
  icons: {
    icon: [
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/icon.svg", type: "image/svg+xml" },
      { url: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
  },
};

// The page opens on the navy hero. Metadata cannot read CSS variables: this is --navy.
export const viewport: Viewport = { themeColor: "#14203b" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The boot script adds classes to <html> before React hydrates.
    <html
      lang="en"
      className={`${display.variable} ${body.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
        {/* The looping films and their posters come from here (lib/media.ts). No crossorigin: the
            video and image requests are no-cors, and the warmed connection has to match them. */}
        <link rel="preconnect" href={MEDIA_ORIGIN} />
      </head>
      {/* ScrollTrigger touches the style attribute on <body> as it loads. */}
      <body suppressHydrationWarning>
        <SmoothScroll>
          <Nav />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
