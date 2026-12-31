import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Layers3,
  School,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import PublicHeader from "@/components/PblicHeader";
import PublicFooter from "@/components/PublicFooter";
import JsonLd from "@/components/JsonLd";
import {
  DAURA_CAMPUS,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
  ZANGO_CAMPUS,
  buildPageMetadata,
} from "@/lib/seo";
import { webPageJsonLd } from "@/lib/structured-data";
import styles from "./page.module.css";

export const metadata = buildPageMetadata({
  title: "Great Achievers International Schools",
  absoluteTitle:
    "Great Achievers International Schools | Daura & Zango, Katsina State",
  description:
    "Official website of Great Achievers International Schools in Daura and Zango, Katsina State, Nigeria. Explore Smart and Islamiya early years, Primary, Junior Secondary and Senior Secondary Science and Art education, admissions and campus visits.",
  path: "/",
  keywords: [
    "Great Achievers International Schools",
    "Great Achievers School",
    "Great Achievers International School Daura",
    "Great Achievers International Schools Zango",
    "private schools in Daura",
    "schools in Daura Katsina State",
    "schools in Zango",
  ],
});

export default function HomePage() {
  return (
    <main className={styles.page}>
      <JsonLd
        data={webPageJsonLd({
          path: "/",
          name: "Great Achievers International Schools — Daura & Zango",
          description:
            "Official homepage of Great Achievers International Schools in Daura and Zango, Katsina State, Nigeria.",
        })}
      />

      <PublicHeader />

      <section className={styles.hero}>
        <div className={styles.orbOne} aria-hidden="true" />
        <div className={styles.orbTwo} aria-hidden="true" />

        <div className={styles.heroInner}>
          <div>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              DAURA &amp; ZANGO CAMPUSES · KATSINA STATE
            </div>

            <h1 className={styles.heroTitle}>
              Great Achievers
              <br />
              International <span>Schools</span>
            </h1>

            <p className={styles.heroLead}>
              A private school community in Daura and Zango, Katsina State,
              nurturing confident learners from early years and Smart/Islamiya
              foundations through Primary, Junior Secondary and Senior Secondary
              Science and Art education.
            </p>

            <div className={styles.mottoPill}>
              <ShieldCheck size={15} aria-hidden="true" />
              Our motto: {SCHOOL_MOTTO}
            </div>

            <div className={styles.heroActions}>
              <Link href="/admissions" className={styles.primaryBtn}>
                Explore Admissions <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/locations/daura" className={styles.secondaryBtn}>
                Visit Daura Campus
              </Link>
              <Link href="/locations/zango" className={styles.secondaryBtn}>
                Visit Zango Campus
              </Link>
            </div>
          </div>

          <aside className={styles.heroPanel} aria-label="School overview">
            <div className={styles.panelHeader}>
              <div className={styles.panelBrand}>
                <span className={styles.panelLogo} aria-hidden="true">
                  <School size={19} />
                </span>
                <div>
                  <strong>School at a Glance</strong>
                  <small>Daura &amp; Zango · Katsina State</small>
                </div>
              </div>
              <span className={styles.panelBadge}>OFFICIAL</span>
            </div>

            <div className={styles.panelGrid}>
              <div className={styles.panelItem}>
                <h2 className={styles.panelItemTitle}>
                  Early Years &amp; Smart
                </h2>
                <p className={styles.panelItemText}>
                  Smart One &amp; Two, Smart Basic 1 &amp; 2 with Islamiya in
                  Daura; KG 1–3 in Zango.
                </p>
              </div>
              <div className={styles.panelItem}>
                <h2 className={styles.panelItemTitle}>Primary School</h2>
                <p className={styles.panelItemText}>
                  Primary 1–4 in Daura and Primary 1–5 in Zango.
                </p>
              </div>
              <div className={styles.panelItem}>
                <h2 className={styles.panelItemTitle}>Junior Secondary</h2>
                <p className={styles.panelItemText}>
                  JSS 1–3 in Daura and JSS 1–2 in Zango.
                </p>
              </div>
              <div className={styles.panelItem}>
                <h2 className={styles.panelItemTitle}>Senior Secondary</h2>
                <p className={styles.panelItemText}>
                  SSS 1–3 Science and Art streams at the Daura campus.
                </p>
              </div>
            </div>

            <div className={styles.panelPortal}>
              <div>
                <strong>Parent, Staff &amp; Management Portal</strong>
                <small>Secure workspace for authorised users</small>
              </div>
              <Link href="/login">
                Sign in <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className={styles.sectionInner}>
          <span className={styles.sectionEyebrow}>OUR CAMPUSES</span>
          <h2 className={styles.sectionTitle}>Two campuses in Katsina State</h2>
          <p className={styles.sectionLead}>
            Great Achievers International Schools operates across Daura and
            Zango, providing families with structured academic progression,
            character formation and a supportive school environment.
          </p>

          <div className={styles.campusGrid}>
            <article className={styles.campusCard}>
              <span className={styles.campusTag}>DAURA CAMPUS</span>
              <h3 className={styles.campusTitle}>{DAURA_CAMPUS.name}</h3>
              <p className={styles.campusAddress}>
                {DAURA_CAMPUS.addressLine}, {DAURA_CAMPUS.locality}{" "}
                {DAURA_CAMPUS.postalCode}, {DAURA_CAMPUS.region}, Nigeria.
              </p>

              <ul className={styles.levelList}>
                <li>Smart One &amp; Two</li>
                <li>Smart Basic 1 &amp; 2 (Islamiya)</li>
                <li>Primary 1–4</li>
                <li>JSS 1–3</li>
                <li>SSS 1–3 Science</li>
                <li>SSS 1–3 Art</li>
              </ul>

              <Link href="/locations/daura" className={styles.campusLink}>
                Daura Campus details{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </article>

            <article className={styles.campusCard}>
              <span className={styles.campusTag}>ZANGO CAMPUS</span>
              <h3 className={styles.campusTitle}>{ZANGO_CAMPUS.name}</h3>
              <p className={styles.campusAddress}>
                {ZANGO_CAMPUS.locality}, {ZANGO_CAMPUS.region}, Nigeria.
              </p>

              <ul className={styles.levelList}>
                <li>KG 1</li>
                <li>KG 2</li>
                <li>KG 3</li>
                <li>Primary 1–5</li>
                <li>JSS 1–2</li>
              </ul>

              <Link href="/locations/zango" className={styles.campusLink}>
                Zango Campus details{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <span className={styles.sectionEyebrow}>ACADEMIC PATHWAYS</span>
          <h2 className={styles.sectionTitle}>
            From early foundations to senior secondary
          </h2>
          <p className={styles.sectionLead}>
            Each stage builds on the last, combining foundational literacy and
            numeracy with character, confidence and purposeful progression.
          </p>

          <div className={styles.levelsGrid}>
            <Link href="/academics/nursery" className={styles.levelCard}>
              <span className={styles.levelIcon} aria-hidden="true">
                <Layers3 size={22} />
              </span>
              <h3 className={styles.levelTitle}>
                Nursery, Smart &amp; Islamiya
              </h3>
              <p className={styles.levelText}>
                Early years foundation classes: Smart One &amp; Two and Smart
                Basic 1 &amp; 2 with Islamiya in Daura, plus KG 1–3 in Zango.
              </p>
              <span className={styles.levelMore}>
                Early years details <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            <Link href="/academics/primary" className={styles.levelCard}>
              <span className={styles.levelIcon} aria-hidden="true">
                <BookOpen size={22} />
              </span>
              <h3 className={styles.levelTitle}>Primary School</h3>
              <p className={styles.levelText}>
                Primary 1–4 in Daura and Primary 1–5 in Zango, building strong
                reading, numeracy, reasoning and study habits.
              </p>
              <span className={styles.levelMore}>
                Primary school details{" "}
                <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            <Link href="/academics/secondary" className={styles.levelCard}>
              <span className={styles.levelIcon} aria-hidden="true">
                <GraduationCap size={22} />
              </span>
              <h3 className={styles.levelTitle}>Secondary School</h3>
              <p className={styles.levelText}>
                JSS 1–3 and SSS 1–3 Science and Art streams in Daura, with JSS
                1–2 at the Zango campus.
              </p>
              <span className={styles.levelMore}>
                Secondary details <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.sectionAlt}>
        <div className={styles.sectionInner}>
          <span className={styles.sectionEyebrow}>PARENT ANSWERS</span>
          <h2 className={styles.sectionTitle}>Specific answers for parents</h2>
          <p className={styles.sectionLead}>
            Quick answers to the questions parents ask most — school fees,
            Islamiya at Daura, and the Daura class pathway.
          </p>

          <div className={styles.levelsGrid}>
            <Link href="/answers/school-fees" className={styles.levelCard}>
              <span className={styles.levelIcon} aria-hidden="true">
                <FileText size={22} />
              </span>
              <h3 className={styles.levelTitle}>School fees</h3>
              <p className={styles.levelText}>
                Published 2026/2027 fees for Daura and Zango campuses, including
                holiday-payment discounts.
              </p>
              <span className={styles.levelMore}>
                View fees <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/answers/islamiya-programme-daura"
              className={styles.levelCard}
            >
              <span className={styles.levelIcon} aria-hidden="true">
                <BookOpen size={22} />
              </span>
              <h3 className={styles.levelTitle}>Islamiya at Daura</h3>
              <p className={styles.levelText}>
                How Islamiya is offered alongside the Smart classes at the Daura
                campus and how the termly fee is calculated.
              </p>
              <span className={styles.levelMore}>
                Islamiya details <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/answers/daura-class-pathway"
              className={styles.levelCard}
            >
              <span className={styles.levelIcon} aria-hidden="true">
                <GraduationCap size={22} />
              </span>
              <h3 className={styles.levelTitle}>Daura class pathway</h3>
              <p className={styles.levelText}>
                From Smart and Primary through JSS to SSS Science and Art
                streams at the Daura campus.
              </p>
              <span className={styles.levelMore}>
                Class pathway <ArrowRight size={14} aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionInner}>
          <span className={styles.sectionEyebrow}>WHY GREAT ACHIEVERS</span>
          <h2 className={styles.sectionTitle}>
            Character, structure and community
          </h2>
          <p className={styles.sectionLead}>
            Our school community is guided by clear values and a commitment to
            steady academic and personal growth.
          </p>

          <div className={styles.whyGrid}>
            <article className={styles.whyItem}>
              <h3 className={styles.whyTitle}>{SCHOOL_MOTTO}</h3>
              <p className={styles.whyText}>
                Our motto reminds pupils and students to act with honesty and
                grow in self-confidence as they learn and serve their community.
              </p>
            </article>

            <article className={styles.whyItem}>
              <h3 className={styles.whyTitle}>Structured progression</h3>
              <p className={styles.whyText}>
                Clear pathways from early years and Smart/Islamiya foundations
                through Primary, Junior Secondary and Senior Secondary Science
                and Art.
              </p>
            </article>

            <article className={styles.whyItem}>
              <h3 className={styles.whyTitle}>Connected school community</h3>
              <p className={styles.whyText}>
                Authorised school administrators, staff and parents use the
                secure management portal for records, examinations, attendance
                and communication.
              </p>
            </article>
          </div>

          <div className={styles.portalCard}>
            <div>
              <h2 className={styles.portalCardTitle}>
                Already part of the Great Achievers community?
              </h2>
              <p className={styles.portalCardText}>
                Sign in to the secure school management portal to access your
                authorised workspace.
              </p>
            </div>
            <Link href="/login" className={styles.primaryBtn}>
              Open School Portal <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* MOBILE APP SECTION */}
      <section id="mobile-app" className={styles.mobileSection}>
        <div className={styles.mobileCard}>
          <div className={styles.mobileDecorOne} aria-hidden="true" />
          <div className={styles.mobileDecorTwo} aria-hidden="true" />

          <div className={styles.mobileCopy}>
            <span className={styles.mobileEyebrow}>
              <Smartphone size={16} aria-hidden="true" />
              THE NEXT STEP · MOBILE APP
            </span>

            <h2 className={styles.mobileTitle}>
              Your school,
              <br />
              closer than ever.
            </h2>

            <p className={styles.mobileText}>
              A dedicated Great Achievers mobile app is coming soon. Parents,
              students and staff will soon be able to check updates, school
              activities, fees and attendance right from their phone.
            </p>

            <div className={styles.mobileActions}>
              <span className={styles.comingSoonButton}>
                Mobile app coming soon{" "}
                <ArrowRight size={17} aria-hidden="true" />
              </span>
            </div>

            <div className={styles.mobileTags}>
              <span>iOS &amp; Android</span>
              <span>Parent &amp; Student Access</span>
              <span>Real-time Notifications</span>
            </div>

            <small className={styles.mobileNote}>
              The app is currently in development. There is no download
              available yet — check back here for launch updates.
            </small>
          </div>

          <div className={styles.phoneVisual}>
            <div className={styles.phoneGlow} aria-hidden="true" />

            <div className={styles.phoneBadgeFloating}>
              <Smartphone size={14} aria-hidden="true" />
              <span>Coming soon</span>
            </div>

            <div className={styles.phoneFrame}>
              <div className={styles.phoneSpeaker} aria-hidden="true" />

              <div className={styles.phoneScreen}>
                <div className={styles.phoneHeader}>
                  <span className={styles.phoneLogo} aria-hidden="true">
                    <GraduationCap size={20} />
                  </span>

                  <div>
                    <strong>School Portal</strong>
                    <small>All in one place</small>
                  </div>
                </div>

                <div className={styles.phoneGreeting}>
                  <small>WELCOME BACK</small>
                  <strong>Your school, simplified.</strong>
                </div>

                <div className={styles.phoneTile}>
                  <Users size={18} aria-hidden="true" />
                  <span>Student records</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>

                <div className={styles.phoneTile}>
                  <FileText size={18} aria-hidden="true" />
                  <span>Exams &amp; results</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>

                <div className={styles.phoneTile}>
                  <CalendarDays size={18} aria-hidden="true" />
                  <span>Attendance</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>

                <div className={styles.phoneTile}>
                  <Clock size={18} aria-hidden="true" />
                  <span>School updates</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </div>

                <div className={styles.phoneBottom}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.ctaBand}>
          <span className={styles.sectionEyebrow} style={{ color: "#d0b3ff" }}>
            ADMISSIONS &amp; VISITS
          </span>
          <h2 className={styles.ctaBandTitle}>
            Ready to learn more about joining Great Achievers?
          </h2>
          <p className={styles.ctaBandText}>
            Explore admission pathways for Daura and Zango campuses, view the
            classes offered at each location, or contact the school office to
            arrange a visit.
          </p>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <Link href="/admissions" className={styles.primaryBtn}>
              Admissions Information <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/contact" className={styles.secondaryBtn}>
              Contact the School
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </main>
  );
}
