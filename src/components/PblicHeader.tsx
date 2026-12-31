import Link from "next/link";
import { School, ArrowUpRight, ChevronDown, Menu } from "lucide-react";
import styles from "@/styles/public-chrome.module.css";

export default function PublicHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link
          href="/"
          className={styles.brand}
          aria-label="Great Achievers International Schools — Home"
        >
          <span className={styles.brandIcon} aria-hidden="true">
            <School size={21} />
          </span>
          <span className={styles.brandText}>
            <strong>Great Achievers International Schools</strong>
            <small>Daura &amp; Zango · Katsina State, Nigeria</small>
          </span>
        </Link>

        <nav className={styles.desktopNav} aria-label="Main navigation">
          <Link href="/about">About</Link>
          <Link href="/academics">Academics</Link>
          <Link href="/admissions">Admissions</Link>
          <Link href="/answers">Answers</Link>

          <details className={styles.navDropdown}>
            <summary>
              Campuses <ChevronDown size={14} aria-hidden="true" />
            </summary>
            <div className={styles.dropdownMenu}>
              <Link href="/locations/daura">Daura Campus</Link>
              <Link href="/locations/zango">Zango Campus</Link>
              <Link href="/#mobile-app">Mobile App</Link>
            </div>
          </details>

          <Link href="/gallery">Gallery</Link>
          <Link href="/faqs">FAQs</Link>
          <Link href="/contact">Contact</Link>
        </nav>

        <Link href="/login" className={styles.portalBtn}>
          School Portal <ArrowUpRight size={15} aria-hidden="true" />
        </Link>

        <details className={styles.mobileNav}>
          <summary aria-label="Open navigation menu">
            <Menu size={17} aria-hidden="true" /> Menu
          </summary>
          <div className={styles.mobilePanel}>
            <Link href="/">Home</Link>
            <Link href="/about">About the School</Link>
            <Link href="/academics">Academics Overview</Link>
            <Link href="/academics/nursery">Nursery, Smart &amp; Islamiya</Link>
            <Link href="/academics/primary">Primary School</Link>
            <Link href="/academics/secondary">Secondary School</Link>
            <Link href="/admissions">Admissions</Link>
            <Link href="/answers">Parent Answers</Link>
            <Link href="/facilities">Facilities</Link>
            <Link href="/gallery">Gallery</Link>
            <Link href="/news">News &amp; Updates</Link>
            <Link href="/#mobile-app">Mobile App (Coming Soon)</Link>
            <Link href="/faqs">FAQs</Link>
            <Link href="/contact">Contact</Link>
            <div className={styles.mobileDivider} />
            <Link href="/locations/daura">Daura Campus</Link>
            <Link href="/locations/zango">Zango Campus</Link>
            <div className={styles.mobileDivider} />
            <Link href="/login">School Portal Sign In</Link>
          </div>
        </details>
      </div>
    </header>
  );
}
