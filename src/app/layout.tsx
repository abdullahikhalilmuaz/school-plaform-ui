import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SCHOOL_NAME } from "@/lib/seo";
import { organizationJsonLd, websiteJsonLd } from "@/lib/structured-data";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SCHOOL_NAME} | Daura & Zango, Katsina State`,
    template: `%s | ${SCHOOL_NAME}`,
  },
  description:
    "Official website of Great Achievers International Schools in Daura and Zango, Katsina State, Nigeria. Explore early years, Smart and Islamiya classes, Primary, Junior Secondary and Senior Secondary Science and Art education, admissions and campus visits.",
  applicationName: SCHOOL_NAME,
  authors: [{ name: SCHOOL_NAME }],
  creator: SCHOOL_NAME,
  publisher: SCHOOL_NAME,
  category: "education",
  keywords: [
    "Great Achievers International Schools",
    "Great Achievers School",
    "Great Achievers International School Daura",
    "Great Achievers International Schools Zango",
    "private schools in Daura",
    "schools in Daura Katsina State",
    "schools in Zango",
    "Nursery school",
    "Primary school",
    "Secondary school",
    "School admissions",
  ],
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: SCHOOL_NAME,
    title: `${SCHOOL_NAME} | Daura & Zango, Katsina State`,
    description:
      "Discover Great Achievers International Schools across Daura and Zango campuses in Katsina State, Nigeria.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: `${SCHOOL_NAME} — Daura and Zango Campuses`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SCHOOL_NAME} | Daura & Zango, Katsina State`,
    description:
      "Discover Great Achievers International Schools across Daura and Zango campuses in Katsina State, Nigeria.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#32145f",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-NG"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        {children}
      </body>
    </html>
  );
}
