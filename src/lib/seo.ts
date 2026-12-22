import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://great-achievers-international-schoo.vercel.app"
).replace(/\/$/, "");

export const SCHOOL_NAME = "Great Achievers International Schools";
export const SCHOOL_MOTTO = "Honesty and Self Confidence";

export const DAURA_CAMPUS = {
  name: "Daura Great Achievers International School",
  shortName: "Daura Campus",
  addressLine:
    "No. 10, Ahmad Lawal/Amadu Mai Suminti Sub-Division Lay-Out, Zango By-Pass",
  locality: "Daura",
  postalCode: "824101",
  region: "Katsina State",
  country: "NG",
  plusCode: "28MJ+54, Daura",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Daura+Great+Achievers+International+School+Zango+By-Pass+Daura+Katsina",
};

export const ZANGO_CAMPUS = {
  name: "Great Achievers International School, Zango",
  shortName: "Zango Campus",
  locality: "Zango",
  region: "Katsina State",
  country: "NG",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Great+Achievers+International+School+Zango+Katsina",
};

export const INSTAGRAM_URL = "https://www.instagram.com/daura.g.a.i.s/";

export const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Great Achievers International Schools — Daura and Zango Campuses, Katsina State",
};

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  if (path === "/" || path === "") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type BuildPageMetadataInput = {
  title: string;
  absoluteTitle?: string;
  description: string;
  path: string;
  keywords?: string[];
};

export function buildPageMetadata({
  title,
  absoluteTitle,
  description,
  path,
  keywords,
}: BuildPageMetadataInput): Metadata {
  const canonicalPath = path === "/" ? "/" : path;
  const resolvedTitle = absoluteTitle ?? `${title} | ${SCHOOL_NAME}`;

  return {
    title: absoluteTitle ? { absolute: absoluteTitle } : title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "website",
      locale: "en_NG",
      url: canonicalPath,
      siteName: SCHOOL_NAME,
      title: resolvedTitle,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description,
      images: [DEFAULT_OG_IMAGE.url],
    },
  };
}