import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, webPageJsonLd } from "@/lib/structured-data";
import styles from "@/styles/public-site.module.css";

export const metadata = buildPageMetadata({
  title: "School Fees (2026/2027)",
  description:
    "Published school fees for the Daura and Zango campuses of Great Achievers International Schools for the 2026/2027 academic session — normal and holiday-payment amounts, Islamiya fees and payment notes.",
  path: "/answers/school-fees",
  keywords: [
    "Great Achievers school fees",
    "school fees Daura",
    "school fees Zango",
    "Great Achievers Daura fees",
    "Great Achievers Zango fees",
    "Islamiya fees Daura",
  ],
});

type FeeRow = { cls: string; normal: string; holiday: string };

const dauraFees: FeeRow[] = [
  { cls: "Smart One", normal: "₦35,000", holiday: "₦33,000" },
  { cls: "Smart Two", normal: "₦25,000", holiday: "₦23,000" },
  { cls: "Smart Basic 1", normal: "₦25,000", holiday: "₦23,000" },
  { cls: "Smart Basic 2", normal: "₦25,000", holiday: "₦23,000" },
  { cls: "Primary 1", normal: "₦18,900", holiday: "₦16,900" },
  { cls: "Primary 2", normal: "₦18,900", holiday: "₦16,900" },
  { cls: "Primary 3", normal: "₦18,900", holiday: "₦16,900" },
  { cls: "Primary 4", normal: "₦18,900", holiday: "₦16,900" },
  { cls: "JSS 1", normal: "₦23,600", holiday: "₦21,600" },
  { cls: "JSS 2", normal: "₦23,600", holiday: "₦21,600" },
  { cls: "JSS 3", normal: "₦23,600", holiday: "₦21,600" },
  { cls: "SSS 1 Science", normal: "₦33,600", holiday: "₦31,600" },
  { cls: "SSS 1 Art", normal: "₦30,000", holiday: "₦28,000" },
  { cls: "SSS 2 Science", normal: "₦33,600", holiday: "₦31,600" },
  { cls: "SSS 2 Art", normal: "₦30,000", holiday: "₦28,000" },
  { cls: "SSS 3 Science", normal: "₦33,600", holiday: "₦31,600" },
  { cls: "SSS 3 Art", normal: "₦30,000", holiday: "₦28,000" },
];

const dauraIslamiya: FeeRow[] = [
  { cls: "Smart One + Islamiya", normal: "₦40,000", holiday: "₦38,000" },
  { cls: "Smart Two + Islamiya", normal: "₦30,000", holiday: "₦28,000" },
  { cls: "Smart Basic 1 + Islamiya", normal: "₦30,000", holiday: "₦28,000" },
  { cls: "Smart Basic 2 + Islamiya", normal: "₦30,000", holiday: "₦28,000" },
];

const zangoFees: FeeRow[] = [
  { cls: "KG 1", normal: "₦12,000", holiday: "₦10,500" },
  { cls: "KG 2", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "KG 3", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "Primary 1", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "Primary 2", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "Primary 3", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "Primary 4", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "Primary 5", normal: "₦10,500", holiday: "₦9,000" },
  { cls: "JSS 1", normal: "₦20,500", holiday: "₦19,000" },
  { cls: "JSS 2", normal: "₦20,500", holiday: "₦19,000" },
];

function FeeList({ rows }: { rows: FeeRow[] }) {
  return (
    <ul className={styles.list}>
      {rows.map((row) => (
        <li className={styles.listItem} key={row.cls}>
          <CheckCircle2 size={17} aria-hidden="true" />
          <span>
            <strong>{row.cls}</strong> — {row.normal} normal, {row.holiday}{" "}
            holiday
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function SchoolFeesPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={[
          webPageJsonLd({
            path: "/answers/school-fees",
            name: "School Fees (2026/2027) — Great Achievers International Schools",
            description:
              "Published fees for the Daura and Zango campuses for the 2026/2027 academic session.",
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Answers", path: "/answers" },
            { name: "School fees", path: "/answers/school-fees" },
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
            <span>School fees</span>
          </nav>
          <p className={styles.eyebrow}>SCHOOL FEES · 2026/2027</p>
          <h1 className={styles.h1}>
            Great Achievers school fees (2026/2027)
          </h1>
          <p className={styles.lead}>
            Published fee amounts for the Daura and Zango campuses for the
            2026/2027 academic session (second and third terms), including the
            holiday-payment discount and the Islamiya option for Smart pupils.
          </p>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Daura campus</h2>
          <p className={styles.sectionLead}>
            Daura Great Achievers International School. Holiday-payment
            discount: ₦2,000 per child.
          </p>

          <div className={styles.card} style={{ marginTop: 20 }}>
            <h3 className={styles.cardTitle}>Normal and holiday fees</h3>
            <FeeList rows={dauraFees} />
          </div>

          <div className={styles.highlight} style={{ marginTop: 20 }}>
            <h3 className={styles.cardTitle}>
              Smart pupils including Islamiya (Daura)
            </h3>
            <p className={styles.cardText}>
              Islamiya fees remain ₦5,000 per term for applicable Smart pupils
              at Daura, added to the Smart tuition:
            </p>
            <FeeList rows={dauraIslamiya} />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Zango campus</h2>
          <p className={styles.sectionLead}>
            Great Achievers International School, Zango. Holiday-payment
            discount: ₦1,500 per child.
          </p>

          <div className={styles.card} style={{ marginTop: 20 }}>
            <h3 className={styles.cardTitle}>Normal and holiday fees</h3>
            <FeeList rows={zangoFees} />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Payment conditions</h2>
          <ul className={styles.list}>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Holiday discounts apply only to full school fees paid before
              resumption.
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Normal fees apply upon resumption.
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Islamiya fees remain ₦5,000 per term for applicable Smart pupils
              at Daura.
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Discounts do not apply to previous debts, textbooks, uniforms or
              other charges.
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              Official receipts must be issued for every payment.
            </li>
            <li className={styles.listItem}>
              <CheckCircle2 size={17} aria-hidden="true" />
              SSS 1: newly registered students pay ₦33,600 in the first term;
              in the second and third terms, the respective Science and Art
              fees apply.
            </li>
          </ul>

          <div className={styles.callout}>
            <strong>Before you pay:</strong> these amounts are the school&apos;s
            2026/2027 second and third term fee schedule. Fees are set per
            academic session — confirm the current amounts with the school
            office before making any payment. See{" "}
            <Link href="/contact">contact &amp; campus visits</Link>.
          </div>

          <div className={styles.inlineLinks}>
            <Link href="/admissions" className={styles.inlineLink}>
              Admissions information
            </Link>
            <Link
              href="/answers/islamiya-programme-daura"
              className={styles.inlineLink}
            >
              Islamiya programme at Daura
            </Link>
            <Link href="/locations/daura" className={styles.inlineLink}>
              Daura campus
            </Link>
            <Link href="/locations/zango" className={styles.inlineLink}>
              Zango campus
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}