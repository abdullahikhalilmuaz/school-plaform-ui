import Link from "next/link";
import { ArrowRight, CheckCircle2, GraduationCap, Users } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "School Admissions",
  description:
    "Admissions information for Great Achievers International Schools in Daura and Zango, Katsina State. Learn about entry classes from Smart and Islamiya foundations through Primary, JSS and SSS Science and Art.",
  path: "/admissions",
  keywords: [
    "Great Achievers Schools Admissions",
    "school admissions Daura",
    "school admissions Zango",
    "private school admission Katsina State",
  ],
});

export default function AdmissionsPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/admissions",
            name: "Admissions — Great Achievers International Schools",
            description:
              "Admissions overview for Daura and Zango campuses of Great Achievers International Schools.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Admissions", path: "/admissions" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Admissions</span>
          </nav>
          <p className={styles.eyebrow}>ADMISSIONS</p>
          <h1 className={styles.h1}>
            Admissions at Great Achievers International Schools
          </h1>
          <p className={styles.lead}>
            Explore entry points at our Daura and Zango campuses. Prospective
            parents can review the classes available at each location and visit
            the campus office to confirm current admission arrangements.
          </p>
          <div className={styles.heroActions}>
            <Link href="/contact" className={styles.buttonPrimary}>
              Contact the school <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/locations/daura" className={styles.buttonSecondary}>
              Daura Campus
            </Link>
            <Link href="/locations/zango" className={styles.buttonSecondary}>
              Zango Campus
            </Link>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Classes available by campus</h2>
          <p className={styles.sectionLead}>
            Each campus offers distinct year groups. Please confirm current
            space availability and term dates directly with the campus office.
          </p>

          <div className={styles.grid2} style={{ marginTop: 24 }}>
            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <GraduationCap size={22} />
              </span>
              <h3 className={styles.cardTitle}>Daura Campus</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Smart One and Smart Two
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Smart Basic 1 and 2 (including Islamiya)
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 1–4
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  JSS 1–3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  SSS 1–3 Science and Art streams
                </li>
              </ul>
              <div className={styles.inlineLinks}>
                <Link href="/academics/nursery" className={styles.inlineLink}>
                  Early years
                </Link>
                <Link href="/academics/primary" className={styles.inlineLink}>
                  Primary
                </Link>
                <Link href="/academics/secondary" className={styles.inlineLink}>
                  Secondary
                </Link>
              </div>
            </article>

            <article className={styles.card}>
              <span className={styles.cardIcon} aria-hidden="true">
                <Users size={22} />
              </span>
              <h3 className={styles.cardTitle}>Zango Campus</h3>
              <ul className={styles.list}>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  KG 1, KG 2 and KG 3
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  Primary 1–5
                </li>
                <li className={styles.listItem}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  JSS 1–2
                </li>
              </ul>
              <div className={styles.inlineLinks}>
                <Link href="/academics/nursery" className={styles.inlineLink}>
                  Nursery / KG
                </Link>
                <Link href="/academics/primary" className={styles.inlineLink}>
                  Primary
                </Link>
                <Link href="/locations/zango" className={styles.inlineLink}>
                  Zango Campus
                </Link>
              </div>
            </article>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>
            How to enquire about admission
          </h2>
          <div className={styles.grid3}>
            <article className={styles.card}>
              <h3 className={styles.cardTitle}>
                1. Review the campus and classes
              </h3>
              <p className={styles.cardText}>
                Decide which campus and year group matches your child’s current
                level and family location.
              </p>
            </article>
            <article className={styles.card}>
              <h3 className={styles.cardTitle}>
                2. Visit or contact the office
              </h3>
              <p className={styles.cardText}>
                Speak with the campus administration to confirm available
                spaces, current requirements and the registration process.
              </p>
            </article>
            <article className={styles.card}>
              <h3 className={styles.cardTitle}>3. Complete registration</h3>
              <p className={styles.cardText}>
                Once placement is confirmed by the school, complete the required
                registration steps and receive official school guidance.
              </p>
            </article>
          </div>

          <div className={styles.callout}>
            <strong>Please note:</strong> Direct telephone and email contact
            details are not yet published on this page. Please visit either
            campus administration office or follow the official Instagram page
            @daura.g.a.i.s for public updates. See our{" "}
            <Link href="/contact">contact page</Link> for campus addresses and
            directions.
          </div>
        </section>

        <div className={styles.portalBanner}>
          <div>
            <h2 className={styles.portalTitle}>Already enrolled?</h2>
            <p className={styles.portalText}>
              Existing parents and staff can sign in to the secure school
              management portal.
            </p>
          </div>
          <Link href="/login" className={styles.buttonPrimary}>
            School Portal <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
