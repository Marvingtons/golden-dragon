/**
 * Old site path -> new route. The one list behind both hosts: next.config.mjs serves it on
 * Vercel, scripts/build-cloudflare.mjs writes it to out/_redirects for Cloudflare Pages.
 */
export const redirects = [
  { source: "/11-about", destination: "/about" },
  { source: "/1-afterschool", destination: "/after-school" },
  { source: "/2-enrichment-list", destination: "/enrichment" },
  { source: "/6-martial-arts", destination: "/martial-arts" },
  { source: "/2627-dates-instructors", destination: "/enrichment" },
  { source: "/12-team", destination: "/team" },
  { source: "/13-team-details", destination: "/team" },
  { source: "/10-careers", destination: "/contact" },
  { source: "/contact-us", destination: "/contact" },
];
