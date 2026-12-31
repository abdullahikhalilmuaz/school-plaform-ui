import Link from "next/link";
import { BookOpen, GraduationCap, Wallet } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "Parent Answers",
  description:
    "Specific answers to common parent questions about Great Achievers International Schools in Daura and Zango — school fees, Islamiya programme and the Daura class pathway.",
  path: "/answers",
  keywords: [
    "Great Achievers school questions",
    "Great Achievers Daura answers",
    "Great Achievers Zango guides",
    "school fees Daura",
    "Islamiya Daura",
  ],
});

const answers = [
  {
    href: "/answers/school-fees",
    title: "School fees (2026/2027)",
    description:
      "Published fee amounts for the Daura and Zango campuses, holiday-payment discounts and Islamiya fees for Smart pupils at Daura.",
    Icon: Wallet,
  },
  {
    href: "/answers/islamiya-programme-daura",
    title: "Islamiya programme at Daura",
    description:
      "How Islamiya is offered alongside the Smart classes at the Daura campus and how the termly fee is calculated.",
    Icon: BookOpen,
  },
  {
    href: "/answers/daura-class-pathway",
    title: "Daura class pathway: Smart, Primary, JSS & SSS",
    description:
      "The classes offered at the Daura campus, from the Smart classes through Primary, Junior Secondary and Senior Secondary Science and Art streams.",
    Icon: GraduationCap,
  },
];

export default function AnswersPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/answers",
            name: "Parent Answers — Great Achievers International Schools",
            description:
              "Specific answers to common parent questions about the school.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Answers", path: "/answers" },
          ]),
        ]}
      />

      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span>Answers</span>
          </nav>
          <p className={styles.eyebrow}>PARENT ANSWERS</p>
          <h1 className={styles.h1}>Answers for Great Achievers parents</h1>
          <p className={styles.lead}>
            Specific answers to the questions parents most often ask about the
            Daura and Zango campuses: school fees, the Islamiya programme and
            the Daura class pathway.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Choose a topic</h2>
          <div className={styles.grid3} style={{ marginTop: 24 }}>
            {answers.map(({ href, title, description, Icon }) => (
              <Link key={href} href={href} className={styles.card}>
                <span className={styles.cardIcon} aria-hidden="true">
                  <Icon size={21} />
                </span>
                <h3 className={styles.cardTitle}>{title}</h3>
                <p className={styles.cardText}>{description}</p>
              </Link>
            ))}
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/faqs" className={styles.inlineLink}>
              All FAQs
            </Link>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions information
            </Link>
            <Link href="/contact" className={styles.inlineLink}>
              Contact the school
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}