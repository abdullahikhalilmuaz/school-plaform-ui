"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  Loader2,
  Users,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./portal.module.css";

interface Child {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  admissionNumber: string;
  classId?: { name: string; arm?: string } | string | null;
  status: string;
}

interface Invoice {
  _id: string;
  balance: number;
  status: string;
}

interface Payment {
  _id: string;
  amount: number;
  status: string;
}

interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

interface ParentProfile {
  name: string;
  email?: string;
  phone?: string;
  relationship?: string;
}

const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((amount || 0) / 100);

const fullName = (child: Child) =>
  [child.firstName, child.middleName, child.lastName].filter(Boolean).join(" ");

export default function ParentOverviewPage() {
  const [parent, setParent] = useState<ParentProfile | null>(null);
  const [children, setChildren] = useState<Child[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [attendance, setAttendance] = useState<AttendanceSummary>({
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
    attendanceRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [childrenRes, invoicesRes, paymentsRes, attendanceRes] =
          await Promise.all([
            api.get("/parent/children"),
            api.get("/parent/invoices"),
            api.get("/parent/payments"),
            api.get("/parent/attendance"),
          ]);

        if (!active) return;

        setParent(childrenRes.data?.data?.parent || null);
        setChildren(childrenRes.data?.data?.children || []);
        setInvoices(invoicesRes.data?.data?.invoices || []);
        setPayments(paymentsRes.data?.data || []);
        setAttendance(
          attendanceRes.data?.data?.summary || {
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
            excused: 0,
            attendanceRate: 0,
          },
        );
      } catch (err: any) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your parent overview.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const outstanding = invoices.reduce(
    (sum, invoice) =>
      sum + (invoice.status === "cancelled" ? 0 : invoice.balance || 0),
    0,
  );

  const totalPaid = payments
    .filter((payment) => payment.status === "successful")
    .reduce((sum, payment) => sum + payment.amount, 0);

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loading}>
          <Loader2 size={25} /> Loading your parent portal...
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>PARENT PORTAL</span>
          <h1>Welcome{parent?.name ? `, ${parent.name}` : ""}</h1>
          <p>
            Stay connected with your children's school activities and records.
          </p>
        </div>
        <Link
          href="/dashboard/parent/children"
          className={styles.primaryButton}
        >
          View my children <ArrowRight size={15} />
        </Link>
      </header>

      {error && <div className={styles.error}>{error}</div>}

      {parent && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Parent profile</h2>
              <p>Your registered contact information</p>
            </div>
            <span className={styles.status + " " + styles.successful}>
              Active account
            </span>
          </div>

          <div className={styles.details}>
            <div className={styles.detail}>
              <span>Full name</span>
              <strong>{parent.name}</strong>
            </div>
            <div className={styles.detail}>
              <span>Email address</span>
              <strong>{parent.email || "—"}</strong>
            </div>
            <div className={styles.detail}>
              <span>Phone number</span>
              <strong>{parent.phone || "—"}</strong>
            </div>
            <div className={styles.detail}>
              <span>Relationship</span>
              <strong>{parent.relationship || "Parent / Guardian"}</strong>
            </div>
          </div>
        </section>
      )}

      <section className={styles.stats}>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Linked children{" "}
            <span className={styles.statIcon}>
              <Users size={18} />
            </span>
          </div>
          <strong>{children.length}</strong>
          <small>Connected student profiles</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Outstanding fees{" "}
            <span className={styles.statIcon}>
              <CreditCard size={18} />
            </span>
          </div>
          <strong>{money(outstanding)}</strong>
          <small>Unpaid invoice balances</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Payments made{" "}
            <span className={styles.statIcon}>
              <Banknote size={18} />
            </span>
          </div>
          <strong>{money(totalPaid)}</strong>
          <small>Confirmed transactions</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Attendance rate{" "}
            <span className={styles.statIcon}>
              <CalendarCheck size={18} />
            </span>
          </div>
          <strong>{attendance.attendanceRate}%</strong>
          <small>{attendance.total} recorded attendance entries</small>
        </article>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>My children</h2>
            <p>Student profiles connected to your account</p>
          </div>
          <Link
            href="/dashboard/parent/children"
            className={styles.secondaryButton}
          >
            All children <ArrowRight size={14} />
          </Link>
        </div>

        {children.length === 0 ? (
          <div className={styles.empty}>
            <strong>No children linked yet</strong>
            Contact the school administrator to link your student profile.
          </div>
        ) : (
          <div className={styles.grid}>
            {children.map((child) => (
              <article className={styles.childCard} key={child._id}>
                <div className={styles.childTop}>
                  <div className={styles.avatar}>
                    {child.firstName?.[0]}
                    {child.lastName?.[0]}
                  </div>
                  <div>
                    <h3>{fullName(child)}</h3>
                    <p>{child.admissionNumber}</p>
                  </div>
                </div>
                <div className={styles.details}>
                  <div className={styles.detail}>
                    <span>Class</span>
                    <strong>
                      {typeof child.classId === "object" && child.classId
                        ? child.classId.name
                        : "Not assigned"}
                    </strong>
                  </div>
                  <div className={styles.detail}>
                    <span>Status</span>
                    <strong>{child.status}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.grid}>
        <Link
          href="/dashboard/parent/fees"
          className={styles.panel}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className={styles.statTop}>
            School fees{" "}
            <span className={styles.statIcon}>
              <CreditCard size={18} />
            </span>
          </div>
          <h2 style={{ fontSize: 17, margin: "14px 0 7px" }}>
            Invoices and balances
          </h2>
          <p style={{ color: "#91899d", fontSize: 12, margin: "0 0 15px" }}>
            Review fee invoices and make online payments.
          </p>
          <span style={{ color: "#7137bd", fontSize: 12, fontWeight: 800 }}>
            Open fees{" "}
            <ArrowRight
              size={14}
              style={{ display: "inline", verticalAlign: "middle" }}
            />
          </span>
        </Link>

        <Link
          href="/dashboard/parent/payments"
          className={styles.panel}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className={styles.statTop}>
            Payment history{" "}
            <span className={styles.statIcon}>
              <Banknote size={18} />
            </span>
          </div>
          <h2 style={{ fontSize: 17, margin: "14px 0 7px" }}>
            Transactions and receipts
          </h2>
          <p style={{ color: "#91899d", fontSize: 12, margin: "0 0 15px" }}>
            See payment records and print receipts.
          </p>
          <span style={{ color: "#7137bd", fontSize: 12, fontWeight: 800 }}>
            View payments{" "}
            <ArrowRight
              size={14}
              style={{ display: "inline", verticalAlign: "middle" }}
            />
          </span>
        </Link>

        <Link
          href="/dashboard/parent/attendance"
          className={styles.panel}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className={styles.statTop}>
            Attendance{" "}
            <span className={styles.statIcon}>
              <GraduationCap size={18} />
            </span>
          </div>
          <h2 style={{ fontSize: 17, margin: "14px 0 7px" }}>
            Attendance records
          </h2>
          <p style={{ color: "#91899d", fontSize: 12, margin: "0 0 15px" }}>
            Monitor attendance for your children.
          </p>
          <span style={{ color: "#7137bd", fontSize: 12, fontWeight: 800 }}>
            View attendance{" "}
            <ArrowRight
              size={14}
              style={{ display: "inline", verticalAlign: "middle" }}
            />
          </span>
        </Link>
        <Link
          href="/dashboard/parent/results"
          className={styles.panel}
          style={{ textDecoration: "none", color: "inherit" }}
        >
          <div className={styles.statTop}>
            Examination results{" "}
            <span className={styles.statIcon}>
              <GraduationCap size={18} />
            </span>
          </div>
          <h2 style={{ fontSize: 17, margin: "14px 0 7px" }}>
            Published student scores
          </h2>
          <p style={{ color: "#91899d", fontSize: 12, margin: "0 0 15px" }}>
            View the published CBT and written assessment results for your children.
          </p>
          <span style={{ color: "#7137bd", fontSize: 12, fontWeight: 800 }}>
            View results{" "}
            <ArrowRight
              size={14}
              style={{ display: "inline", verticalAlign: "middle" }}
            />
          </span>
        </Link>
      </section>

      <footer className={styles.footerNote}>
        Great Achievers International Schools · Parent Portal
      </footer>
    </main>
  );
}
