import Link from "next/link";
import { ArrowRight, CheckCircle2, School, ShieldCheck } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import {
  DAURA_CAMPUS,
  SCHOOL_MOTTO,
  buildPageMetadata,
} from "@/lib/seo";
import {
  breadcrumbJsonLd,
  dauraSchoolJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Daura Campus",
  absoluteTitle:
    "Daura Campus | Great Achievers International School Daura, Katsina",
  description:
    "Daura Great Achievers International School, located along Zango By-Pass, Ahmad Lawal/Amadu Mai Suminti Layout, Daura 824101, Katsina State. Smart, Islamiya, Primary 1–4, JSS 1–3 and SSS 1–3 Science & Art.",
  path: "/locations/daura",
  keywords: [
    "Great Achievers International Schools Daura",
    "Great Achievers School Daura Katsina",
    "Daura Great Achievers International School",
    "private schools in Daura",
  ],
});

export default function DauraCampusPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/locations/daura",
            name: "Daura Campus — Great Achievers International School Daura",
            description:
              "Daura Great Achievers International School campus details, classes and address.",
          }),
          dauraSchoolJsonLd(),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Daura Campus", path: "/locations/daura" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Daura Campus</span>
          </nav>
          <p className={styles.eyebrow}>DAURA · KATSINA STATE</p>
          <h1 className={styles.h1}>{DAURA_CAMPUS.name}</h1>
          <p className={styles.lead}>
            Located in Daura, Katsina State, our Daura campus provides a
            complete pathway from early years and Smart/Islamiya foundations to
            Senior Secondary Science and Art streams.
          </p>
          <div className={styles.heroActions}>
            <a
              href={DAURA_CAMPUS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.buttonPrimary}
            >
              Open in Google Maps <ArrowRight size={16} aria-hidden="true" />
            </a>
            <Link href="/admissions" className={styles.buttonSecondary}>
              Admissions information
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <div className={styles.split}>
          <div>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Classes offered in Daura</h2>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Smart One &amp; Smart Two
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Smart Basic 1 &amp; Smart Basic 2 (including Islamiya)
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 1–4
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Junior Secondary: JSS 1–3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Senior Secondary: SSS 1–3 Science and Art streams
                </li>
              </ul>

              <div className={styles.inlineLinks}>
                <Link href="/academics/nursery" className={styles.inlineLink}>
                  Early years &amp; Smart <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href="/academics/primary" className={styles.inlineLink}>
                  Primary 1–4
                </Link>
                <Link href="/academics/secondary" className={styles.inlineLink}>
                  JSS &amp; SSS
                </Link>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Campus address &amp; access</h2>
              <p className={styles.sectionLead}>
                {DAURA_CAMPUS.addressLine}, {DAURA_CAMPUS.locality}{" "}
                {DAURA_CAMPUS.postalCode}, {DAURA_CAMPUS.region}, Nigeria.
              </p>
              <p className={styles.note}>
                Plus Code: {DAURA_CAMPUS.plusCode}. The public Google Maps
                listing for the Daura campus notes a wheelchair-accessible
                entrance and parking.
              </p>
            </section>
          </div>

          <aside className={styles.asideCard}>
            <h2 className={styles.asideTitle}>Daura campus at a glance</h2>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Official Name</span>
              <span className={styles.metaValue}>{DAURA_CAMPUS.name}</span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Motto</span>
              <span className={styles.metaValue}>{SCHOOL_MOTTO}</span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Levels</span>
              <span className={styles.metaValue}>
                Smart &amp; Islamiya · Primary 1–4 · JSS 1–3 · SSS 1–3 Science
                &amp; Art
              </span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Location</span>
              <span className={styles.metaValue}>
                Zango By-Pass, Daura 824101, Katsina State
              </span>
            </div>
            <div className={styles.inlineLinks}>
              <Link href="/contact" className={styles.inlineLink}>
                Contact &amp; visits
              </Link>
              <Link href="/faqs" className={styles.inlineLink}>
                FAQs
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}