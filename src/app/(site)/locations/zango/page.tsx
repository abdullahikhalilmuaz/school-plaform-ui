import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import {
  SCHOOL_MOTTO,
  ZANGO_CAMPUS,
  buildPageMetadata,
} from "@/lib/seo";
import {
  breadcrumbJsonLd,
  webPageJsonLd,
  zangoSchoolJsonLd,
} from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Zango Campus",
  absoluteTitle:
    "Zango Campus | Great Achievers International School, Zango",
  description:
    "Great Achievers International School, Zango in Katsina State offers KG 1–3, Primary 1–5 and JSS 1–2 in a supportive learning environment.",
  path: "/locations/zango",
  keywords: [
    "Great Achievers International Schools Zango",
    "Great Achievers School Zango",
    "schools in Zango",
    "KG Primary JSS Zango Katsina",
  ],
});

export default function ZangoCampusPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/locations/zango",
            name: "Zango Campus — Great Achievers International School, Zango",
            description:
              "Great Achievers International School, Zango campus details and classes.",
          }),
          zangoSchoolJsonLd(),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Zango Campus", path: "/locations/zango" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Zango Campus</span>
          </nav>
          <p className={styles.eyebrow}>ZANGO · KATSINA STATE</p>
          <h1 className={styles.h1}>{ZANGO_CAMPUS.name}</h1>
          <p className={styles.lead}>
            Serving families in Zango and surrounding communities with early
            years, primary and junior secondary education in a caring school
            environment.
          </p>
          <div className={styles.heroActions}>
            <a
              href={ZANGO_CAMPUS.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.buttonPrimary}
            >
              Search on Google Maps <ArrowRight size={16} aria-hidden="true" />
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
              <h2 className={styles.sectionTitle}>Classes offered in Zango</h2>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Kindergarten: KG 1, KG 2 and KG 3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary: Primary 1, 2, 3, 4 and 5
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Junior Secondary: JSS 1 and JSS 2
                </li>
              </ul>

              <div className={styles.inlineLinks}>
                <Link href="/academics/nursery" className={styles.inlineLink}>
                  KG 1–3 <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href="/academics/primary" className={styles.inlineLink}>
                  Primary 1–5
                </Link>
                <Link href="/academics/secondary" className={styles.inlineLink}>
                  JSS 1–2
                </Link>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Finding the Zango campus</h2>
              <p className={styles.sectionLead}>
                Great Achievers International School, Zango is located in{" "}
                {ZANGO_CAMPUS.locality}, {ZANGO_CAMPUS.region}, Nigeria.
              </p>
              <p className={styles.note}>
                For precise directions to the school gate, please speak with
                the campus administration or use the map search link above.
              </p>
            </section>
          </div>

          <aside className={styles.asideCard}>
            <h2 className={styles.asideTitle}>Zango campus at a glance</h2>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Official Name</span>
              <span className={styles.metaValue}>{ZANGO_CAMPUS.name}</span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Motto</span>
              <span className={styles.metaValue}>{SCHOOL_MOTTO}</span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Levels</span>
              <span className={styles.metaValue}>
                KG 1–3 · Primary 1–5 · JSS 1–2
              </span>
            </div>
            <div className={styles.metaRow}>
              <span className={styles.metaLabel}>Location</span>
              <span className={styles.metaValue}>
                Zango, Katsina State, Nigeria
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