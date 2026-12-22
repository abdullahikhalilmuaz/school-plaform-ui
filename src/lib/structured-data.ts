import {
  DAURA_CAMPUS,
  INSTAGRAM_URL,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  SITE_URL,
  ZANGO_CAMPUS,
  absoluteUrl,
} from "@/lib/seo";

export type JsonLdData = Record<string, unknown> | Record<string, unknown>[];

export function organizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "@id": `${SITE_URL}/#organization`,
    name: SCHOOL_NAME,
    alternateName: [
      "Great Achievers",
      "Great Achievers School",
      "Great Achievers Schools",
      "Great Achievers International School",
    ],
    url: SITE_URL,
    slogan: SCHOOL_MOTTO,
    logo: absoluteUrl("/favicon.ico"),
    sameAs: [INSTAGRAM_URL],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Daura and Zango",
      addressRegion: "Katsina State",
      addressCountry: "NG",
    },
  };
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SCHOOL_NAME,
    url: SITE_URL,
    inLanguage: "en-NG",
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

export function dauraSchoolJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "School",
    "@id": `${SITE_URL}/locations/daura#school`,
    name: DAURA_CAMPUS.name,
    alternateName: "Great Achievers International School Daura",
    url: absoluteUrl("/locations/daura"),
    slogan: SCHOOL_MOTTO,
    parentOrganization: {
      "@id": `${SITE_URL}/#organization`,
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: DAURA_CAMPUS.addressLine,
      addressLocality: DAURA_CAMPUS.locality,
      postalCode: DAURA_CAMPUS.postalCode,
      addressRegion: DAURA_CAMPUS.region,
      addressCountry: DAURA_CAMPUS.country,
    },
    hasMap: DAURA_CAMPUS.mapsUrl,
    areaServed: {
      "@type": "City",
      name: "Daura",
    },
  };
}

export function zangoSchoolJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "School",
    "@id": `${SITE_URL}/locations/zango#school`,
    name: ZANGO_CAMPUS.name,
    alternateName: "Great Achievers International School Zango",
    url: absoluteUrl("/locations/zango"),
    slogan: SCHOOL_MOTTO,
    parentOrganization: {
      "@id": `${SITE_URL}/#organization`,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: ZANGO_CAMPUS.locality,
      addressRegion: ZANGO_CAMPUS.region,
      addressCountry: ZANGO_CAMPUS.country,
    },
    hasMap: ZANGO_CAMPUS.mapsUrl,
    areaServed: {
      "@type": "Place",
      name: "Zango, Katsina State",
    },
  };
}

export function webPageJsonLd({
  path,
  name,
  description,
}: {
  path: string;
  name: string;
  description: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "en-NG",
    isPartOf: {
      "@id": `${SITE_URL}/#website`,
    },
    about: {
      "@id": `${SITE_URL}/#organization`,
    },
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(
  faqs: Array<{ question: string; answer: string }>,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}