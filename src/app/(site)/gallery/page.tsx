import Link from "next/link";
import { ArrowRight, GraduationCap, Users } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import SchoolGallery from "@/components/SchoolGallery";
import {
  absoluteUrl,
  buildPageMetadata,
  INSTAGRAM_URL,
} from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import { galleryItems } from "@/lib/gallery-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "School Gallery & Campus Life",
  description:
    "Explore moments from school life, awards of excellence, science laboratory sessions and learning activities at Great Achievers International Schools in Daura and Zango, Katsina State.",
  path: "/gallery",
  keywords: [
    "Great Achievers school photos",
    "Daura Great Achievers International School",
    "Zango school gallery",
    "Great Achievers awards",
  ],
});

const galleryJsonLd = {
  "@context": "https://schema.org",
  "@type": "ImageGallery",
  name: "Great Achievers International Schools Gallery",
  description:
    "Photos of awards, science learning and campus life at Great Achievers International Schools in Daura and Zango.",
  image: galleryItems.slice(0, 12).map((item) => ({
    "@type": "ImageObject",
    contentUrl: absoluteUrl(item.src),
    name: item.title,
    description: item.description,
  })),
};

export default function GalleryPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/gallery",
            name: "Gallery & Campus Life — Great Achievers International Schools",
            description:
              "Visual overview of school life, awards and learning at Daura and Zango campuses.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Gallery", path: "/gallery" },
          ]),
          galleryJsonLd,
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Gallery</span>
          </nav>
          <p className={styles.eyebrow}>SCHOOL LIFE</p>
          <h1 className={styles.h1}>School Life &amp; Gallery</h1>
          <p className={styles.lead}>
            A glimpse into the awards, practical learning and community moments
            that shape life at Great Achievers International Schools across
            Daura and Zango.
          </p>
          <div className={styles.heroActions}>
            <Link href="/admissions" className={styles.buttonPrimary}>
              Admissions <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/contact" className={styles.buttonSecondary}>
              Visit the school
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Moments from our school community
          </h2>
          <p className={styles.sectionLead}>
            Tap any photo to open the viewer. Use the category buttons to browse
            awards, science laboratory sessions and campus community moments.
          </p>

          <SchoolGallery items={galleryItems} />

          <div className={styles.inlineLinks}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
            >
              View public updates on Instagram{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </a>
            <Link href="/news" className={styles.inlineLink}>
              School news &amp; updates
            </Link>
            <Link href="/contact" className={styles.inlineLink}>
              Contact the school <Users size={14} aria-hidden="true" />
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions information <GraduationCap size={14} aria-hidden="true" />
            </Link>
          </div>

          <p className={styles.note}>
            More photographs from both campuses will be added as they are
            supplied. Follow the school&apos;s public Instagram for recent
            updates.
          </p>
        </section>
      </div>
    </div>
  );
}