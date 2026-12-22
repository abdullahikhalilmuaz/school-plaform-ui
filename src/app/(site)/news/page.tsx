import Link from "next/link";
import { ArrowRight, CalendarDays, FileText, Users } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, INSTAGRAM_URL } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "News, Events & School Updates",
  description:
    "Official updates and community information from Great Achievers International Schools in Daura and Zango, Katsina State.",
  path: "/news",
  keywords: [
    "Great Achievers school news",
    "Daura Great Achievers updates",
    "Zango school events",
  ],
});

export default function NewsPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/news",
            name: "News & Updates — Great Achievers International Schools",
            description:
              "School updates and community information from Daura and Zango campuses.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "News", path: "/news" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>News</span>
          </nav>
          <p className={styles.eyebrow}>SCHOOL UPDATES</p>
          <h1 className={styles.h1}>News, Events &amp; School Updates</h1>
          <p className={styles.lead}>
            Official notices and community information from our Daura and Zango
            campuses will be shared here as the school term progresses.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>What you will find here</h2>
          <p className={styles.sectionLead}>
            This page is prepared for verified school announcements. We do not
            publish unconfirmed dates, awards or examination results.
          </p>

          <div className={styles.grid3} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <CalendarDays size={21} />
              </span>
              <h3 className={styles.cardTitle}>Term &amp; Academic Notices</h3>
              <p className={styles.cardText}>
                Resumption dates, examination notices and academic calendar
                reminders issued by the school administration.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <Users size={21} />
              </span>
              <h3 className={styles.cardTitle}>Admissions &amp; Campus Updates</h3>
              <p className={styles.cardText}>
                Information about admission windows, class availability and
                campus activities across Daura and Zango.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <FileText size={21} />
              </span>
              <h3 className={styles.cardTitle}>Community &amp; Student Life</h3>
              <p className={styles.cardText}>
                Highlights from school life, graduation celebrations and
                community engagement when confirmed by the school.
              </p>
            </article>
          </div>

          <div className={styles.callout}>
            <strong>Current updates:</strong> For timely public posts and
            community photos, follow the school’s official Instagram page{" "}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "underline", fontWeight: 700 }}
            >
              @daura.g.a.i.s
            </a>
            . Official Facebook presence is listed as “Great Achievers
            International School Daura”.
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/gallery" className={styles.inlineLink}>
              View school gallery <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/contact" className={styles.inlineLink}>
              Contact the school
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}