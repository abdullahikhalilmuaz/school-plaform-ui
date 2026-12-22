import Link from "next/link";
import { ArrowRight, CalendarDays, School, Users } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import {
  DAURA_CAMPUS,
  INSTAGRAM_URL,
  ZANGO_CAMPUS,
  buildPageMetadata,
} from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Contact & Campus Visits",
  description:
    "Contact and visit Great Achievers International Schools. Find campus locations in Daura and Zango, Katsina State, directions and enquiry guidance.",
  path: "/contact",
  keywords: [
    "Great Achievers Schools contact",
    "Great Achievers International Schools Daura",
    "Great Achievers International Schools Zango",
    "schools in Daura Katsina State",
  ],
});

export default function ContactPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/contact",
            name: "Contact — Great Achievers International Schools",
            description:
              "Campus addresses and contact guidance for Daura and Zango campuses.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Contact</span>
          </nav>
          <p className={styles.eyebrow}>GET IN TOUCH</p>
          <h1 className={styles.h1}>Contact Great Achievers International Schools</h1>
          <p className={styles.lead}>
            Visit either of our campuses in Daura and Zango, Katsina State, or
            use the directions below to plan your enquiry.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Campus locations</h2>
          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <School size={21} />
              </span>
              <h3 className={styles.cardTitle}>Daura Campus</h3>
              <p className={styles.cardText}>
                <strong>{DAURA_CAMPUS.name}</strong>
                <br />
                {DAURA_CAMPUS.addressLine}, {DAURA_CAMPUS.locality}{" "}
                {DAURA_CAMPUS.postalCode}, {DAURA_CAMPUS.region}, Nigeria.
              </p>
              <p className={styles.note}>
                Plus Code: {DAURA_CAMPUS.plusCode}
              </p>
              <div className={styles.inlineLinks}>
                <a
                  href={DAURA_CAMPUS.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.inlineLink}
                >
                  Open in Google Maps <ArrowRight size={14} aria-hidden="true" />
                </a>
                <Link href="/locations/daura" className={styles.inlineLink}>
                  Campus page
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus</h3>
              <p className={styles.cardText}>
                <strong>{ZANGO_CAMPUS.name}</strong>
                <br />
                {ZANGO_CAMPUS.locality}, {ZANGO_CAMPUS.region}, Nigeria.
              </p>
              <p className={styles.note}>
                Please confirm exact directions with the campus administration.
              </p>
              <div className={styles.inlineLinks}>
                <a
                  href={ZANGO_CAMPUS.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.inlineLink}
                >
                  Search on Google Maps <ArrowRight size={14} aria-hidden="true" />
                </a>
                <Link href="/locations/zango" className={styles.inlineLink}>
                  Campus page
                </Link>
              </div>
            </article>
          </div>

          <div className={styles.callout}>
            <strong>Telephone and email details:</strong> Direct phone numbers
            and email addresses for the campuses have not been published on
            this website yet. For immediate assistance, please visit the campus
            administration office. Public social updates are available on{" "}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: "underline", fontWeight: 700 }}
            >
              Instagram @daura.g.a.i.s
            </a>
            .
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Other helpful links</h2>
          <div className={styles.grid3}>
            <Link href="/admissions" className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <Users size={20} />
              </span>
              <h3 className={styles.cardTitle}>Admissions</h3>
              <p className={styles.cardText}>
                Classes available at each campus and enquiry steps.
              </p>
            </Link>
            <Link href="/academics" className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <CalendarDays size={20} />
              </span>
              <h3 className={styles.cardTitle}>Academic Programmes</h3>
              <p className={styles.cardText}>
                Early years, Primary, JSS and SSS pathways.
              </p>
            </Link>
            <Link href="/faqs" className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <School size={20} />
              </span>
              <h3 className={styles.cardTitle}>FAQs</h3>
              <p className={styles.cardText}>
                Answers to common questions from parents and visitors.
              </p>
            </Link>
          </div>
        </section>

        <div className={styles.portalBanner}>
          <div>
            <h2 className={styles.portalTitle}>School management portal</h2>
            <p className={styles.portalText}>
              If you are staff, an administrator or a parent with an account,
              sign in to the secure portal.
            </p>
          </div>
          <Link href="/login" className={styles.buttonPrimary}>
            Portal Sign In <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}