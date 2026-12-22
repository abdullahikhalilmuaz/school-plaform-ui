import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Campus Facilities & Learning Environment",
  description:
    "Learn about the learning environment and campus facilities supporting pupils and students at Great Achievers International Schools in Daura and Zango, Katsina State.",
  path: "/facilities",
  keywords: [
    "Great Achievers school facilities",
    "Daura school campus",
    "Zango school campus",
    "learning environment Katsina",
  ],
});

export default function FacilitiesPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/facilities",
            name: "Facilities — Great Achievers International Schools",
            description:
              "Campus learning environment and facilities information for Daura and Zango.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Facilities", path: "/facilities" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Facilities</span>
          </nav>
          <p className={styles.eyebrow}>LEARNING ENVIRONMENT</p>
          <h1 className={styles.h1}>Campus Facilities &amp; Learning Environment</h1>
          <p className={styles.lead}>
            Our campuses in Daura and Zango provide focused learning spaces for
            early years, primary and secondary pupils and students.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Verified campus information</h2>
          <p className={styles.sectionLead}>
            We publish only confirmed campus details. For a guided tour or
            specific facility questions, please visit or contact the campus
            administration office.
          </p>

          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <ShieldCheck size={21} />
              </span>
              <h3 className={styles.cardTitle}>Daura Campus</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Classrooms supporting Smart, Primary, JSS and SSS levels
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Islamiya programme integrated for Smart Basic pupils
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Wheelchair-accessible entrance and parking noted on the
                  campus Google Maps listing
                </li>
              </ul>
              <div className={styles.inlineLinks}>
                <Link href="/locations/daura" className={styles.inlineLink}>
                  Daura Campus details <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Learning spaces for KG 1–3 and Primary 1–5
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Junior secondary support for JSS 1–2
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Dedicated campus environment in Zango, Katsina State
                </li>
              </ul>
              <div className={styles.inlineLinks}>
                <Link href="/locations/zango" className={styles.inlineLink}>
                  Zango Campus details <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>

          <div className={styles.callout}>
            <strong>Facility visits:</strong> Arrangements for viewing
            classrooms and campus areas should be confirmed with the school
            administration. We do not publish unverified facility claims on this
            website.
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/academics" className={styles.inlineLink}>
              Academic programmes <ArrowRight size={14} aria-hidden="true" />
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