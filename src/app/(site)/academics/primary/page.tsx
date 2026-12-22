import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Primary School",
  description:
    "Primary school education at Great Achievers International Schools: Primary 1–4 in Daura and Primary 1–5 in Zango, building literacy, numeracy and character.",
  path: "/academics/primary",
  keywords: [
    "Primary school Daura",
    "Primary school Zango",
    "Private primary school Katsina",
    "Great Achievers primary",
  ],
});

export default function PrimaryPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/academics/primary",
            name: "Primary School — Great Achievers International Schools",
            description: "Primary 1–4 in Daura and Primary 1–5 in Zango.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Academics", path: "/academics" },
            { name: "Primary School", path: "/academics/primary" },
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
            <span>Primary School</span>
          </nav>
          <p className={styles.eyebrow}>PRIMARY EDUCATION</p>
          <h1 className={styles.h1}>Primary School</h1>
          <p className={styles.lead}>
            Building strong foundations in reading, writing, mathematics,
            reasoning and responsible conduct across our Daura and Zango
            campuses.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Primary classes by campus</h2>
          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <BookOpen size={21} />
              </span>
              <h3 className={styles.cardTitle}>Daura Campus</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 2
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 4
                </li>
              </ul>
              <p className={styles.note}>
                After Primary 4 at Daura, pupils progress into JSS 1 at the
                same campus.
              </p>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 2
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 4
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 5
                </li>
              </ul>
              <p className={styles.note}>
                Zango primary pupils progress into JSS 1–2 at the Zango campus.
              </p>
            </article>
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/academics/secondary" className={styles.inlineLink}>
              Next: Secondary School <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Apply / Enquire <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}