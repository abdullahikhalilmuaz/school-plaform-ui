import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  ShieldCheck,
  Smartphone,
  Users,
  Wallet,
} from "lucide-react";

import styles from "./page.module.css";

const features = [
  {
    icon: Users,
    title: "Student management",
    description:
      "Keep student profiles, guardians, classes and important school records organised in one place.",
    tag: "Student records",
  },
  {
    icon: Wallet,
    title: "Simplified school fees",
    description:
      "Record fee payments, monitor outstanding balances and keep financial information organised.",
    tag: "Finance",
  },
  {
    icon: CalendarCheck,
    title: "Attendance tracking",
    description:
      "Manage attendance records and make it easier to keep track of daily school activities.",
    tag: "Daily operations",
  },
  {
    icon: CreditCard,
    title: "Payment management",
    description:
      "Keep payment records and transaction history accessible through your school workspace.",
    tag: "Payments",
  },
  {
    icon: BookOpen,
    title: "Academic organisation",
    description:
      "Manage classes and related academic information from a centralised platform.",
    tag: "Academics",
  },
  {
    icon: ShieldCheck,
    title: "Connected school access",
    description:
      "Give authorised school administrators, staff and parents access to the information relevant to them.",
    tag: "Secure access",
  },
];

const steps = [
  {
    number: "01",
    title: "Access your portal",
    description: "Sign in securely using your existing school account.",
  },
  {
    number: "02",
    title: "Find your workspace",
    description:
      "Access the school and the features available to your account.",
  },
  {
    number: "03",
    title: "Manage with ease",
    description:
      "Keep school records, payments and everyday activities organised.",
  },
];

export default function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.heroSection}>
        <div className={styles.orbOne} />
        <div className={styles.orbTwo} />

        <header className={styles.header}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandIcon}>
              <GraduationCap size={25} />
            </span>

            <span className={styles.brandText}>
              <strong>Great Achievers</strong>
              <small>School Management System</small>
            </span>
          </Link>

          <nav className={styles.nav}>
            <Link href="#features">Features</Link>
            <Link href="#how-it-works">How it works</Link>
            <Link href="#mobile-app">Mobile app</Link>
          </nav>

          <Link href="/login" className={styles.headerButton}>
            Sign in <ArrowUpRight size={17} />
          </Link>
        </header>

        <div className={styles.heroContent}>
          <div className={styles.heroCopy}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowDot} />
              SMARTER SCHOOL MANAGEMENT
            </div>

            <h1>
              Your school.
              <br />
              Your people.
              <br />
              <span>One connected</span>
              <br />
              workspace.
            </h1>

            <p className={styles.heroDescription}>
              A simpler way to manage school activities. Bring student records,
              fee management, attendance and parent access together in one
              organised platform.
            </p>

            <div className={styles.heroActions}>
              <Link href="/login" className={styles.primaryButton}>
                Access your portal <ArrowRight size={19} />
              </Link>

              <Link href="#features" className={styles.secondaryButton}>
                Explore the platform
              </Link>
            </div>

            <div className={styles.heroTrust}>
              <ShieldCheck size={18} />
              <span>One platform for your everyday school activities</span>
            </div>
          </div>

          <div className={styles.previewWrap}>
            <div className={styles.previewGlow} />

            <div className={styles.dashboardPreview}>
              <div className={styles.previewTop}>
                <div className={styles.previewBrand}>
                  <span className={styles.miniLogo}>
                    <GraduationCap size={18} />
                  </span>

                  <div>
                    <strong>School Workspace</strong>
                    <small>Management portal</small>
                  </div>
                </div>

                <span className={styles.onlineStatus}>
                  <span /> Connected
                </span>
              </div>

              <div className={styles.previewWelcome}>
                <div>
                  <small>YOUR SCHOOL, IN ONE PLACE</small>
                  <h3>Everything in order.</h3>
                  <p>Manage your school from a central workspace.</p>
                </div>

                <div className={styles.welcomeIcon}>
                  <GraduationCap size={28} />
                </div>
              </div>

              <div className={styles.previewLabel}>YOUR WORKSPACE</div>

              <div className={styles.previewGrid}>
                <div className={styles.previewCard}>
                  <span className={`${styles.previewIcon} ${styles.purple}`}>
                    <Users size={19} />
                  </span>
                  <strong>Students</strong>
                  <small>Student records</small>
                </div>

                <div className={styles.previewCard}>
                  <span className={`${styles.previewIcon} ${styles.orange}`}>
                    <Wallet size={19} />
                  </span>
                  <strong>School fees</strong>
                  <small>Fee management</small>
                </div>

                <div className={styles.previewCard}>
                  <span className={`${styles.previewIcon} ${styles.blue}`}>
                    <CalendarCheck size={19} />
                  </span>
                  <strong>Attendance</strong>
                  <small>Daily records</small>
                </div>

                <div className={styles.previewCard}>
                  <span className={`${styles.previewIcon} ${styles.green}`}>
                    <CreditCard size={19} />
                  </span>
                  <strong>Payments</strong>
                  <small>Transaction history</small>
                </div>
              </div>

              <div className={styles.previewBottom}>
                <div className={styles.previewBottomIcon}>
                  <ShieldCheck size={19} />
                </div>

                <div>
                  <strong>Everything connected</strong>
                  <small>One organised school management experience.</small>
                </div>

                <CheckCircle2 size={20} className={styles.checkIcon} />
              </div>
            </div>

            <div className={styles.floatingCard}>
              <span className={styles.floatingIcon}>
                <Smartphone size={20} />
              </span>

              <div>
                <strong>Ready for mobile</strong>
                <small>A more convenient way to stay connected.</small>
              </div>
            </div>

            <div className={styles.floatingBadge}>
              <CheckCircle2 size={16} />
              <span>Simple. Connected. Organised.</span>
            </div>
          </div>
        </div>

        <div className={styles.heroBottom}>
          <span>DESIGNED FOR MODERN SCHOOLS</span>
          <div className={styles.bottomLine} />
          <span>ONE CONNECTED EXPERIENCE</span>
        </div>
      </section>

      <section className={styles.introSection}>
        <div className={styles.introInner}>
          <div className={styles.introIcon}>
            <GraduationCap size={27} />
          </div>

          <div>
            <span className={styles.sectionEyebrow}>A BETTER WAY TO WORK</span>

            <h2>
              Spend less time juggling records.
              <br />
              Spend more time making a difference.
            </h2>
          </div>

          <p>
            School administration involves many moving parts. This platform
            brings essential school management activities into one accessible
            workspace, helping your team stay organised and connected.
          </p>
        </div>
      </section>

      <section id="features" className={styles.featuresSection}>
        <div className={styles.sectionHeading}>
          <span className={styles.sectionEyebrow}>THE PLATFORM</span>

          <h2>
            Everything important.
            <br />
            <span>In one place.</span>
          </h2>

          <p>
            Practical tools that help your school manage its everyday activities
            with greater organisation.
          </p>
        </div>

        <div className={styles.featuresGrid}>
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article key={feature.title} className={styles.featureCard}>
                <div className={styles.featureTop}>
                  <span className={styles.featureIcon}>
                    <Icon size={23} />
                  </span>

                  <span className={styles.featureTag}>{feature.tag}</span>
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <div className={styles.featureArrow}>
                  <ArrowUpRight size={18} />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className={styles.stepsSection}>
        <div className={styles.stepsHeading}>
          <span className={styles.sectionEyebrow}>GETTING STARTED</span>

          <h2>Everything starts with a sign in.</h2>

          <p>
            Your school workspace is designed to make everyday access
            straightforward.
          </p>
        </div>

        <div className={styles.stepsGrid}>
          {steps.map((step) => (
            <div className={styles.stepCard} key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="mobile-app" className={styles.mobileSection}>
        <div className={styles.mobileCard}>
          <div className={styles.mobileDecorOne} />
          <div className={styles.mobileDecorTwo} />

          <div className={styles.mobileCopy}>
            <span className={styles.mobileEyebrow}>
              <Smartphone size={16} />
              THE NEXT STEP
            </span>

            <h2>
              Your school,
              <br />
              closer than ever.
            </h2>

            <p>
              A dedicated mobile app is coming soon. Enjoy a more convenient way
              to access your school workspace, stay connected and manage
              important activities right from your phone.
            </p>

            <span className={styles.comingSoonButton}>
              Mobile app coming soon <ArrowRight size={18} />
            </span>

            <small className={styles.mobileNote}>
              The app is currently in development. There is no download
              available yet.
            </small>
          </div>

          <div className={styles.phoneVisual}>
            <div className={styles.phoneFrame}>
              <div className={styles.phoneSpeaker} />

              <div className={styles.phoneScreen}>
                <div className={styles.phoneHeader}>
                  <span className={styles.phoneLogo}>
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
                  <Users size={19} />
                  <span>Student records</span>
                  <ArrowUpRight size={15} />
                </div>

                <div className={styles.phoneTile}>
                  <CreditCard size={19} />
                  <span>Fee payments</span>
                  <ArrowUpRight size={15} />
                </div>

                <div className={styles.phoneTile}>
                  <CalendarCheck size={19} />
                  <span>Attendance</span>
                  <ArrowUpRight size={15} />
                </div>

                <div className={styles.phoneBottom}>
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>

            <div className={styles.phoneGlow} />
          </div>
        </div>
      </section>

      <section className={styles.finalCta}>
        <span className={styles.sectionEyebrow}>
          YOUR SCHOOL WORKSPACE AWAITS
        </span>

        <h2>Ready to get started?</h2>

        <p>
          Sign in and access the tools that help keep your school organised.
        </p>

        <Link href="/login" className={styles.primaryButton}>
          Enter your school portal <ArrowRight size={19} />
        </Link>
      </section>

      <footer className={styles.footer}>
        <Link href="/" className={styles.footerBrand}>
          <span className={styles.brandIcon}>
            <GraduationCap size={22} />
          </span>

          <span>
            <strong>Great Achievers</strong>
            <small>School Management System</small>
          </span>
        </Link>

        <span className={styles.copyright}>
          © 2026 Great Achievers. All rights reserved.
        </span>

        <Link href="/login" className={styles.footerLink}>
          Portal sign in <ArrowUpRight size={15} />
        </Link>
      </footer>
    </main>
  );
}
