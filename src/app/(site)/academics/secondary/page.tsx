import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Secondary School (JSS & SSS)",
  description:
    "Secondary education at Great Achievers International Schools: JSS 1–3 and SSS 1–3 Science & Art streams at the Daura campus, and JSS 1–2 at the Zango campus.",
  path: "/academics/secondary",
  keywords: [
    "Secondary school Daura",
    "JSS Daura Katsina",
    "SSS Science Art Daura",
    "Secondary education Daura",
    "JSS Zango",
  ],
});

export default function SecondaryPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/academics/secondary",
            name: "Secondary School — Great Achievers International Schools",
            description:
              "JSS and SSS Science and Art pathways in Daura, and JSS 1–2 in Zango.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Academics", path: "/academics" },
            { name: "Secondary School", path: "/academics/secondary" },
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
            <span>Secondary School</span>
          </nav>
          <p className={styles.eyebrow}>SECONDARY EDUCATION</p>
          <h1 className={styles.h1}>Secondary School — Junior &amp; Senior</h1>
          <p className={styles.lead}>
            Academic progression for junior and senior secondary students at
            Great Achievers International Schools in Katsina State.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Secondary pathways</h2>
          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <GraduationCap size={21} />
              </span>
              <h3 className={styles.cardTitle}>Daura Campus — JSS &amp; SSS</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  JSS 1, JSS 2 and JSS 3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  SSS 1, SSS 2 and SSS 3 — Science stream
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  SSS 1, SSS 2 and SSS 3 — Art stream
                </li>
              </ul>
              <p className={styles.note}>
                Senior secondary students at Daura are grouped into Science and
                Art pathways.
              </p>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus — Junior Secondary</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  JSS 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  JSS 2
                </li>
              </ul>
              <p className={styles.note}>
                Zango campus currently covers KG 1–3, Primary 1–5 and JSS 1–2.
              </p>
            </article>
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/academics/primary" className={styles.inlineLink}>
              Back: Primary School <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions information <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/locations/daura" className={styles.inlineLink}>
              Daura Campus
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}