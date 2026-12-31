import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Islamiya Programme at Daura",
  description:
    "Islamiya is offered alongside the Smart classes at the Daura campus (Smart One, Smart Two, Smart Basic 1 and Smart Basic 2). Islamiya fees are ₦5,000 per term per pupil.",
  path: "/answers/islamiya-programme-daura",
  keywords: [
    "Islamiya Daura",
    "Islamiya school Daura",
    "Smart Basic Islamiya Daura",
    "Islamic studies Daura",
  ],
});

export default function IslamiyaPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/answers/islamiya-programme-daura",
            name: "Islamiya Programme at Daura — Great Achievers International Schools",
            description:
              "Islamiya alongside the Smart classes at the Daura campus.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Answers", path: "/answers" },
            {
              name: "Islamiya programme at Daura",
              path: "/answers/islamiya-programme-daura",
            },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/answers">Answers</Link>
            <span aria-hidden="true">/</span>
            <span>Islamiya programme</span>
          </nav>
          <p className={styles.eyebrow}>ISLAMIYA · DAURA CAMPUS</p>
          <h1 className={styles.h1}>Islamiya programme at Daura</h1>
          <p className={styles.lead}>
            Islamiya is an Islamic studies programme offered alongside the
            Smart classes at the Daura campus.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            Which classes include Islamiya?
          </h2>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Smart One
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Smart Two
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Smart Basic 1
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Smart Basic 2
            </li>
          </ul>
          <p className={styles.note}>
            Islamiya is listed in the school&apos;s 2026/2027 fee schedule for
            Smart pupils at the Daura campus. For Zango enquiries, contact the
            school office.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>How is the fee calculated?</h2>
          <p className={styles.sectionLead}>
            Islamiya fees are ₦5,000 per term per pupil, added on top of the
            Smart tuition.
          </p>
          <div className={styles.card} style={{ marginTop: 20 }}>
            <h3 className={styles.cardTitle}>
              Smart tuition including Islamiya
            </h3>
            <ul className={styles.list}>
              <li className={styles.listItem}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>
                  <strong>Smart One</strong> — ₦40,000 normal, ₦38,000 holiday
                </span>
              </li>
              <li className={styles.listItem}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>
                  <strong>Smart Two</strong> — ₦30,000 normal, ₦28,000 holiday
                </span>
              </li>
              <li className={styles.listItem}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>
                  <strong>Smart Basic 1</strong> — ₦30,000 normal, ₦28,000
                  holiday
                </span>
              </li>
              <li className={styles.listItem}>
                <CheckCircle2 size={17} aria-hidden="true" />
                <span>
                  <strong>Smart Basic 2</strong> — ₦30,000 normal, ₦28,000
                  holiday
                </span>
              </li>
            </ul>
          </div>
        </section>

        <div className={styles.inlineLinks}>
          <Link href="/answers/school-fees" className={styles.inlineLink}>
            School fees
          </Link>
          <Link href="/locations/daura" className={styles.inlineLink}>
            Daura campus
          </Link>
          <Link href="/admissions" className={styles.inlineLink}>
            Admissions
          </Link>
          <Link href="/contact" className={styles.inlineLink}>
            Contact
          </Link>
        </div>
      </div>
    </div>
  );
}