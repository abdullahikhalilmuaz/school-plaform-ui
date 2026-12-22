import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Layers3 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Academic Programmes",
  description:
    "Academic programmes at Great Achievers International Schools across Daura and Zango campuses: early years, Smart and Islamiya foundations, Primary, Junior Secondary and Senior Secondary Science and Art.",
  path: "/academics",
  keywords: [
    "Great Achievers academic programmes",
    "Nursery school Daura",
    "Primary school Daura",
    "Secondary school Daura",
    "schools in Zango",
  ],
});

export default function AcademicsPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/academics",
            name: "Academic Programmes — Great Achievers International Schools",
            description:
              "Academic levels and pathways across Daura and Zango campuses.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Academics", path: "/academics" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Academics</span>
          </nav>
          <p className={styles.eyebrow}>ACADEMICS</p>
          <h1 className={styles.h1}>Academic Programmes &amp; Pathways</h1>
          <p className={styles.lead}>
            Structured learning across early years, primary and secondary stages
            at our Daura and Zango campuses in Katsina State.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Choose an academic stage</h2>
          <p className={styles.sectionLead}>
            Our programmes are organised into clear stages so parents and
            students understand progression from foundational classes to senior
            secondary.
          </p>

          <div className={styles.grid3} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <Layers3 size={21} />
              </span>
              <h3 className={styles.cardTitle}>
                Nursery, Smart &amp; Islamiya
              </h3>
              <p className={styles.cardText}>
                Early years classes at Daura (Smart One &amp; Two, Smart Basic 1
                &amp; 2 with Islamiya) and Zango (KG 1–3).
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/academics/nursery" className={styles.inlineLink}>
                  View early years <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <BookOpen size={21} />
              </span>
              <h3 className={styles.cardTitle}>Primary School</h3>
              <p className={styles.cardText}>
                Primary 1–4 in Daura and Primary 1–5 in Zango, establishing
                strong literacy, numeracy and study foundations.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/academics/primary" className={styles.inlineLink}>
                  View primary <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <GraduationCap size={21} />
              </span>
              <h3 className={styles.cardTitle}>Secondary School</h3>
              <p className={styles.cardText}>
                JSS 1–3 and SSS 1–3 Science &amp; Art in Daura, plus JSS 1–2 in
                Zango.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/academics/secondary" className={styles.inlineLink}>
                  View secondary <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Continuity across campuses</h2>
          <p className={styles.sectionLead}>
            Our two campuses support different age ranges while maintaining a
            shared commitment to academic structure and character development.
          </p>
          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Daura Campus pathway</h3>
              <p className={styles.cardText}>
                Smart One &amp; Two → Smart Basic 1 &amp; 2 (with Islamiya) →
                Primary 1–4 → JSS 1–3 → SSS 1–3 Science or Art.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/locations/daura" className={styles.inlineLink}>
                  Daura Campus <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus pathway</h3>
              <p className={styles.cardText}>
                KG 1–3 → Primary 1–5 → JSS 1–2, focusing on strong early years,
                primary and junior secondary foundations.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/locations/zango" className={styles.inlineLink}>
                  Zango Campus <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}
