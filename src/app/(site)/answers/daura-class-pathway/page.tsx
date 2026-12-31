import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Daura Class Pathway: Smart, Primary, JSS & SSS",
  description:
    "The classes offered at the Daura campus of Great Achievers International Schools: Smart One & Two, Smart Basic 1 & 2, Primary 1–4, JSS 1–3 and SSS 1–3 Science and Art streams.",
  path: "/answers/daura-class-pathway",
  keywords: [
    "Daura class pathway",
    "Daura primary JSS SSS",
    "Great Achievers Daura classes",
    "Smart Basic Daura",
  ],
});

export default function DauraClassPathwayPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/answers/daura-class-pathway",
            name: "Daura Class Pathway — Great Achievers International Schools",
            description:
              "Classes offered at the Daura campus from Smart through SSS.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Answers", path: "/answers" },
            {
              name: "Daura class pathway",
              path: "/answers/daura-class-pathway",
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
            <span>Daura class pathway</span>
          </nav>
          <p className={styles.eyebrow}>DAURA · CLASS PATHWAY</p>
          <h1 className={styles.h1}>
            Daura class pathway: Smart, Primary, JSS &amp; SSS
          </h1>
          <p className={styles.lead}>
            The Daura campus runs from the Smart classes through Primary,
            Junior Secondary and Senior Secondary Science and Art streams.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <CheckCircle2 size={21} />
              </span>
              <h2 className={styles.cardTitle}>Smart classes</h2>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Smart One
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Smart Two
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Smart Basic 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Smart Basic 2
                </li>
              </ul>
              <p className={styles.note}>
                Islamiya is offered alongside these Smart classes at Daura —{" "}
                <Link href="/answers/islamiya-programme-daura">learn more</Link>.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <CheckCircle2 size={21} />
              </span>
              <h2 className={styles.cardTitle}>Primary</h2>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Primary 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Primary 2
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Primary 3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  Primary 4
                </li>
              </ul>
              <p className={styles.note}>
                Primary at Daura runs to Primary 4.{" "}
                <Link href="/academics/primary">Primary overview</Link>.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <CheckCircle2 size={21} />
              </span>
              <h2 className={styles.cardTitle}>Junior Secondary</h2>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  JSS 1
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  JSS 2
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  JSS 3
                </li>
              </ul>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <CheckCircle2 size={21} />
              </span>
              <h2 className={styles.cardTitle}>Senior Secondary</h2>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  SSS 1 Science / SSS 1 Art
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  SSS 2 Science / SSS 2 Art
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  SSS 3 Science / SSS 3 Art
                </li>
              </ul>
              <p className={styles.note}>
                <Link href="/academics/secondary">Secondary overview</Link>.
              </p>
            </article>
          </div>

          <p className={styles.note}>
            Placement and progression between classes are confirmed by the
            school. The Zango campus currently runs KG 1–3, Primary 1–5 and JSS
            1–2 — see{" "}
            <Link href="/locations/zango">Zango campus</Link>.
          </p>

          <div className={styles.inlineLinks}>
            <Link href="/answers/school-fees" className={styles.inlineLink}>
              School fees
            </Link>
            <Link href="/locations/daura" className={styles.inlineLink}>
              Daura campus
            </Link>
            <Link href="/academics" className={styles.inlineLink}>
              Academic programmes
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}