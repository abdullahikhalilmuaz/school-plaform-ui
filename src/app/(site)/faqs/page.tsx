import Link from "next/link";
import { ArrowRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, SCHOOL_MOTTO } from "@/lib/seo";
import {
  breadcrumbJsonLd,
  faqJsonLd,
  webPageJsonLd,
} from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Admissions & School FAQs",
  description:
    "Answers to common questions about Great Achievers International Schools admissions, classes offered, Daura and Zango campuses, school values and the parent/staff portal.",
  path: "/faqs",
  keywords: [
    "Great Achievers School FAQ",
    "Great Achievers admissions",
    "schools in Daura Katsina State",
    "schools in Zango",
  ],
});

const faqs = [
  {
    question: "Where is Great Achievers International Schools located?",
    answer:
      "Great Achievers International Schools operates two campuses in Katsina State, Nigeria: Daura Great Achievers International School along Zango By-Pass, Daura (824101), and Great Achievers International School, Zango.",
  },
  {
    question: "What classes are offered at the Daura campus?",
    answer:
      "The Daura campus offers Smart One and Smart Two, Smart Basic 1 and 2 including Islamiya, Primary 1–4, JSS 1–3, and SSS 1–3 in Science and Art streams.",
  },
  {
    question: "What classes are offered at the Zango campus?",
    answer:
      "The Zango campus offers KG 1, KG 2, KG 3, Primary 1–5 and JSS 1–2.",
  },
  {
    question: "What is the school motto?",
    answer: `The motto of Great Achievers International Schools is "${SCHOOL_MOTTO}".`,
  },
  {
    question: "How do I enquire about admission?",
    answer:
      "Review the Admissions page for class levels by campus, then visit the relevant campus administration office to confirm available spaces, current requirements and registration steps.",
  },
  {
    question: "Does the school have a parent and staff portal?",
    answer:
      "Yes. Authorised administrators, staff and parents can sign in through the secure School Management Portal at /login.",
  },
  {
    question: "Where can I see public school updates and photos?",
    answer:
      "Public social updates are available on the school’s official Instagram account @daura.g.a.i.s, and our website Gallery and News pages.",
  },
  {
    question: "Are school fees published on the website?",
    answer:
      "No. Fee schedules are issued directly to parents and guardians by the school administration for each academic session and term.",
  },
];

export default function FaqsPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/faqs",
            name: "FAQs — Great Achievers International Schools",
            description: "Answers to common questions about the school.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "FAQs", path: "/faqs" },
          ]),
          faqJsonLd(faqs),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>FAQs</span>
          </nav>
          <p className={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</p>
          <h1 className={styles.h1}>Admissions &amp; School FAQs</h1>
          <p className={styles.lead}>
            Quick answers for parents, guardians and visitors about our
            campuses, classes and school community.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Common questions</h2>
          <div className={styles.faqList}>
            {faqs.map((faq) => (
              <article key={faq.question} className={styles.faqItem}>
                <h3 className={styles.faqQ}>{faq.question}</h3>
                <p className={styles.faqA}>{faq.answer}</p>
              </article>
            ))}
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions overview <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link href="/contact" className={styles.inlineLink}>
              Contact &amp; campus addresses
            </Link>
            <Link href="/login" className={styles.inlineLink}>
              School portal sign in
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}