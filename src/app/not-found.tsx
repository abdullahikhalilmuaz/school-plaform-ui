import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import styles from "@/styles/not-found.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.badge}>
          <GraduationCap size={28} />
        </div>
        <p className={styles.code}>404 · PAGE NOT FOUND</p>
        <h1 className={styles.title}>We couldn’t find that page</h1>
        <p className={styles.text}>
          The link may be outdated or the page may have moved. Explore our
          school homepage, admissions information or campus locations below.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={styles.primary}>
            Return to homepage <ArrowRight size={16} />
          </Link>
          <Link href="/admissions" className={styles.secondary}>
            Admissions
          </Link>
          <Link href="/contact" className={styles.secondary}>
            Contact us
          </Link>
          <Link href="/login" className={styles.secondary}>
            School portal
          </Link>
        </div>
      </section>
    </main>
  );
}