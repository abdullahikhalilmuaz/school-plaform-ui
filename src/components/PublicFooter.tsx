import Link from "next/link";
import { GraduationCap, ArrowUpRight } from "lucide-react";
import styles from "@/styles/public-chrome.module.css";
import {
  DAURA_CAMPUS,
  INSTAGRAM_URL,
  SCHOOL_MOTTO,
  SCHOOL_NAME,
} from "@/lib/seo";

export default function PublicFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div>
          <Link href="/" className={styles.footerBrand}>
            <span className={styles.brandIcon} aria-hidden="true">
              <GraduationCap size={20} />
            </span>
            <span>
              <strong>{SCHOOL_NAME}</strong>
              <small>Daura &amp; Zango Campuses</small>
            </span>
          </Link>
          <p className={styles.footerBlurb}>
            A private school community in Katsina State, Nigeria, offering
            structured early years, Smart and Islamiya foundations, Primary,
            Junior Secondary and Senior Secondary Science and Art education.
          </p>
          <span className={styles.footerMotto}>{SCHOOL_MOTTO}</span>
        </div>

        <div>
          <h2 className={styles.footerHeading}>School</h2>
          <div className={styles.footerLinks}>
            <Link href="/about">About Us</Link>
            <Link href="/admissions">Admissions</Link>
            <Link href="/academics">Academic Programmes</Link>
            <Link href="/facilities">Facilities</Link>
            <Link href="/news">News &amp; Updates</Link>
            <Link href="/faqs">FAQs</Link>
          </div>
        </div>

        <div>
          <h2 className={styles.footerHeading}>Campuses</h2>
          <div className={styles.footerLinks}>
            <Link href="/locations/daura">Daura Campus</Link>
            <Link href="/locations/zango">Zango Campus</Link>
            <Link href="/academics/nursery">Nursery &amp; Smart Classes</Link>
            <Link href="/academics/primary">Primary School</Link>
            <Link href="/academics/secondary">Secondary School</Link>
            <Link href="/contact">Contact &amp; Visits</Link>
          </div>
        </div>

        <div>
          <h2 className={styles.footerHeading}>Visit &amp; Connect</h2>
          <p className={styles.footerAddress}>
            <strong>Daura Campus:</strong>
            <br />
            {DAURA_CAMPUS.addressLine}, {DAURA_CAMPUS.locality}{" "}
            {DAURA_CAMPUS.postalCode}, {DAURA_CAMPUS.region}.
          </p>
          <p className={styles.footerAddress}>
            <strong>Zango Campus:</strong>
            <br />
            {DAURA_CAMPUS.region}, Nigeria.
          </p>
          <div className={styles.footerLinks}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram · @daura.g.a.i.s
            </a>
            <Link href="/login">
              School Management Portal <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <span>© 2026 {SCHOOL_NAME}. All rights reserved.</span>
        <span>
          <Link href="/login">Staff &amp; Parent Portal</Link> ·{" "}
          <Link href="/contact">Contact the School</Link>
        </span>
      </div>
    </footer>
  );
}