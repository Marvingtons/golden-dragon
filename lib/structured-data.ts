import { brandMotto, business, homeMeta, siteUrl } from "@/content/site";

export const localBusiness = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: business.name,
  alternateName: business.alternateName,
  slogan: `${brandMotto.line} ${brandMotto.support}`,
  description: homeMeta.description,
  telephone: business.phoneHref.replace("tel:", ""),
  address: {
    "@type": "PostalAddress",
    streetAddress: business.street,
    addressLocality: business.city,
    addressRegion: business.region,
    postalCode: business.postalCode,
    addressCountry: business.country,
  },
  openingHoursSpecification: business.hours.map(({ days, opens, closes }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: days,
    opens,
    closes,
  })),
  ...(siteUrl
    ? {
        url: siteUrl,
        image: new URL("/img/hero.jpg", siteUrl).href,
        logo: new URL("/brand/icon-512.png", siteUrl).href,
      }
    : {}),
};
