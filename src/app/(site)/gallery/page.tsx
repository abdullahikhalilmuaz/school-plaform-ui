import Link from "next/link";
import { ArrowRight, GraduationCap, Users } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, INSTAGRAM_URL } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "School Gallery & Campus Life",
  description:
    "Explore moments from school life, graduation celebrations and learning activities at Great Achievers International Schools in Daura and Zango, Katsina State.",
  path: "/gallery",
  keywords: [
    "Great Achievers school photos",
    "Daura Great Achievers International School",
    "Zango school gallery",
  ],
});

const galleryItems = [
  {
    title: "Graduation & Student Milestones",
    description:
      "Celebrating pupils and students as they complete important stages of their education at Great Achievers International Schools.",
    visualLabel: "Graduation and student achievement moments",
  },
  {
    title: "Smart & Islamiya Foundations",
    description:
      "Early years and Smart Basic learning in Daura, where young pupils build literacy, numeracy, confidence and faith-informed values.",
    visualLabel: "Early years and Smart Islamiya learning",
  },
  {
    title: "Primary School Learning",
    description:
      "Classroom life and foundational learning for Primary pupils across the Daura and Zango campuses.",
    visualLabel: "Primary pupils learning together",
  },
  {
    title: "Secondary School Life",
    description:
      "Junior and Senior Secondary students progressing through Science and Art pathways at the Daura campus.",
    visualLabel: "Secondary school students in class",
  },
];

export default function GalleryPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/gallery",
            name: "Gallery & Campus Life — Great Achievers International Schools",
            description:
              "Visual overview of school life and milestones at Daura and Zango campuses.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Gallery", path: "/gallery" },
          ]),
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
            A glimpse into the stages, celebrations and community moments that
            shape life at Great Achievers International Schools.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Moments from our school community</h2>
          <p className={styles.sectionLead}>
            Official school photographs can be added here as they are supplied
            by the campuses. Below are the core areas of school life.
          </p>

          <div className={styles.galleryGrid}>
            {galleryItems.map((item) => (
              <figure key={item.title} className={styles.galleryCard}>
                <div
                  className={styles.galleryVisual}
                  role="img"
                  aria-label={item.visualLabel}
                >
                  {item.title}
                </div>
                <figcaption className={styles.galleryCaption}>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className={styles.inlineLinks}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.inlineLink}
            >
              View public updates on Instagram <ArrowRight size={14} aria-hidden="true" />
            </a>
            <Link href="/news" className={styles.inlineLink}>
              School news &amp; updates
            </Link>
            <Link href="/contact" className={styles.inlineLink}>
              Contact the school <Users size={14} aria-hidden="true" />
            </Link>
          </div>

          <p className={styles.note}>
            Authentic campus photographs should be added to the project’s
            public assets before launch for the best visual and SEO experience.
          </p>
        </section>
      </div>
    </div>
  );
}