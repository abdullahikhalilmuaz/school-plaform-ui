import Link from "next/link";
import { ArrowRight, CheckCircle2, Layers3 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Nursery, Smart & Islamiya Classes",
  description:
    "Early years education at Great Achievers International Schools: Smart One & Two and Smart Basic 1 & 2 with Islamiya in Daura, and KG 1–3 at the Zango campus.",
  path: "/academics/nursery",
  keywords: [
    "Nursery school Daura",
    "Smart Basic Islamiya Daura",
    "KG 1 KG 2 KG 3 Zango",
    "Early years education Katsina",
  ],
});

export default function NurseryPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/academics/nursery",
            name: "Nursery, Smart & Islamiya Classes — Great Achievers International Schools",
            description:
              "Early years and Smart/Islamiya foundations in Daura and Zango.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Academics", path: "/academics" },
            { name: "Nursery, Smart & Islamiya", path: "/academics/nursery" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/academics">Academics</Link>
            <span aria-hidden="true">/</span>
            <span>Nursery, Smart &amp; Islamiya</span>
          </nav>
          <p className={styles.eyebrow}>EARLY YEARS FOUNDATION</p>
          <h1 className={styles.h1}>Nursery, Smart &amp; Islamiya Classes</h1>
          <p className={styles.lead}>
            A caring start to school life, building early literacy, numeracy,
            confidence and character in Daura and Zango.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Classes offered</h2>
          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <Layers3 size={21} />
              </span>
              <h3 className={styles.cardTitle}>
                Daura Campus — Smart Foundation
              </h3>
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
                  Smart Basic 1 (with Islamiya)
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Smart Basic 2 (with Islamiya)
                </li>
              </ul>
              <p className={styles.note}>
                Smart pupils at the Daura campus include Islamiya alongside the
                core early years programme.
              </p>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus — Kindergarten</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  KG 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  KG 2
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  KG 3
                </li>
              </ul>
              <p className={styles.note}>
                Early years learners at Zango progress into Primary 1–5 at the
                same campus.
              </p>
            </article>
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/academics/primary" className={styles.inlineLink}>
              Next: Primary School <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions information <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/locations/daura" className={styles.inlineLink}>
              Daura Campus
            </Link>
            <Link href="/locations/zango" className={styles.inlineLink}>
              Zango Campus
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
