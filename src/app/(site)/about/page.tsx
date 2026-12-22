import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, ShieldCheck, Users } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, SCHOOL_MOTTO, SCHOOL_NAME } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "About Us",
  description:
    "Learn about Great Achievers International Schools in Daura and Zango, Katsina State, our motto Honesty and Self Confidence, our academic structure and school community.",
  path: "/about",
  keywords: [
    "About Great Achievers Schools",
    "Great Achievers International Schools",
    "Great Achievers School Katsina",
  ],
});

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/about",
            name: `About ${SCHOOL_NAME}`,
            description:
              "About Great Achievers International Schools, Daura and Zango campuses, Katsina State.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>About</span>
          </nav>
          <p className={styles.eyebrow}>ABOUT THE SCHOOL</p>
          <h1 className={styles.h1}>About Great Achievers International Schools</h1>
          <p className={styles.lead}>
            A private school community serving families in Daura and Zango,
            Katsina State, Nigeria, with structured education from early years
            through senior secondary school.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Our identity and purpose</h2>
          <p className={styles.sectionLead}>
            Great Achievers International Schools exists to provide a caring,
            disciplined and academically purposeful environment for pupils and
            students. Our guiding motto is <strong>{SCHOOL_MOTTO}</strong>,
            reminding every learner to act honestly and grow in confidence.
          </p>

          <div className={styles.grid2} style={{ marginTop: 28 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <ShieldCheck size={21} />
              </span>
              <h3 className={styles.cardTitle}>Character and values</h3>
              <p className={styles.cardText}>
                We place honesty, self-confidence and respectful conduct at the
                heart of school life so that pupils and students develop both
                academically and personally.
              </p>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <BookOpen size={21} />
              </span>
              <h3 className={styles.cardTitle}>Structured learning pathways</h3>
              <p className={styles.cardText}>
                Learners progress through clear stages: early years and
                Smart/Islamiya foundations, Primary, Junior Secondary, and
                Senior Secondary Science and Art streams.
              </p>
            </article>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Our campuses</h2>
          <p className={styles.sectionLead}>
            Our two campuses serve distinct groups of learners while sharing the
            same commitment to quality and care.
          </p>

          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Daura Campus</h3>
              <p className={styles.cardText}>
                Daura Great Achievers International School is located along
                Zango By-Pass, Daura, Katsina State. It offers Smart One &amp;
                Two, Smart Basic 1 &amp; 2 with Islamiya, Primary 1–4, JSS 1–3
                and SSS 1–3 in Science and Art streams.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/locations/daura" className={styles.inlineLink}>
                  Explore Daura Campus <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <h3 className={styles.cardTitle}>Zango Campus</h3>
              <p className={styles.cardText}>
                Great Achievers International School, Zango offers KG 1–3,
                Primary 1–5 and JSS 1–2, providing a strong early years and
                primary foundation with progression into junior secondary.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/locations/zango" className={styles.inlineLink}>
                  Explore Zango Campus <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.split}>
            <div className={styles.highlight}>
              <h2 className={styles.sectionTitle} style={{ fontSize: 26 }}>
                A connected school community
              </h2>
              <p className={styles.sectionLead}>
                Alongside classroom learning, Great Achievers International
                Schools uses a secure school management platform for authorised
                staff, administrators and parents to manage school operations.
              </p>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Clear academic progression across campuses
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Parent portal access for authorised school communication
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Staff tools for examinations, records and daily administration
                </li>
              </ul>
            </div>

            <aside className={styles.asideCard}>
              <h2 className={styles.asideTitle}>Visit or enquire</h2>
              <p className={styles.asideText}>
                Prospective parents are welcome to explore our admissions
                information or contact the school offices for guidance on class
                placement and campus visits.
              </p>
              <div className={styles.inlineLinks}>
                <Link href="/admissions" className={styles.inlineLink}>
                  Admissions <ArrowRight size={14} aria-hidden="true" />
                </Link>
                <Link href="/contact" className={styles.inlineLink}>
                  Contact <Users size={14} aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}