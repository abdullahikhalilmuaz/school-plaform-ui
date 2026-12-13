
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, GraduationCap, Loader2, Users } from "lucide-react";
import api from "@/lib/api";
import styles from "../portal.module.css";

interface SchoolClass {
  _id: string;
  name: string;
  level?: string;
  arm?: string;
}

interface Child {
  _id: string;
  admissionNumber: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  gender: string;
  dateOfBirth?: string;
  admissionDate?: string;
  status: string;
  classId?: SchoolClass | string | null;
}

const fullName = (child: Child) =>
  [child.firstName, child.middleName, child.lastName].filter(Boolean).join(" ");

const className = (value: Child["classId"]) => {
  if (!value) return "Not assigned";
  if (typeof value === "string") return "Class assigned";
  return [value.name, value.arm].filter(Boolean).join(" ");
};

const date = (value?: string) =>
  value ? new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }) : "—";

export default function ParentChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    api.get("/parent/children")
      .then((response) => {
        if (active) setChildren(response.data?.data?.children || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Unable to load your children's profiles.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>FAMILY PORTAL</span>
          <h1>My Children</h1>
          <p>View your children's school profiles and academic information.</p>
        </div>
        <Link href="/dashboard/parent" className={styles.secondaryButton}>
          Parent overview <ArrowRight size={15} />
        </Link>
      </header>

      <section className={styles.stats}>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Linked children <span className={styles.statIcon}><Users size={18} /></span>
          </div>
          <strong>{loading ? "—" : children.length}</strong>
          <small>Children connected to your parent account</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Active students <span className={styles.statIcon}><GraduationCap size={18} /></span>
          </div>
          <strong>{loading ? "—" : children.filter((c) => c.status === "active").length}</strong>
          <small>Currently active school profiles</small>
        </article>
      </section>

      {error && <div className={styles.error}>{error}</div>}

      {loading ? (
        <div className={styles.loading}><Loader2 size={24} /> Loading student profiles...</div>
      ) : children.length === 0 ? (
        <div className={styles.empty}>
          <strong>No children linked yet</strong>
          Your school administrator needs to link your parent account to a student profile.
        </div>
      ) : (
        <section className={styles.grid}>
          {children.map((child) => (
            <article className={styles.childCard} key={child._id}>
              <div className={styles.childTop}>
                <div className={styles.avatar}>
                  {child.firstName?.[0]}{child.lastName?.[0]}
                </div>
                <div>
                  <h3>{fullName(child)}</h3>
                  <p>{child.admissionNumber}</p>
                </div>
              </div>

              <div className={styles.details}>
                <div className={styles.detail}>
                  <span>Class</span>
                  <strong>{className(child.classId)}</strong>
                </div>
                <div className={styles.detail}>
                  <span>Student status</span>
                  <strong>{child.status}</strong>
                </div>
                <div className={styles.detail}>
                  <span>Gender</span>
                  <strong>{child.gender || "—"}</strong>
                </div>
                <div className={styles.detail}>
                  <span>Date of birth</span>
                  <strong>{date(child.dateOfBirth)}</strong>
                </div>
                <div className={styles.detail}>
                  <span>Admission date</span>
                  <strong>{date(child.admissionDate)}</strong>
                </div>
                <div className={styles.detail}>
                  <span>Student record</span>
                  <strong><BookOpen size={13} style={{ display: "inline", verticalAlign: "middle" }} /> Linked</strong>
                </div>
              </div>

              <div style={{ display: "flex", gap: 9, flexWrap: "wrap", marginTop: 18 }}>
                <Link className={styles.secondaryButton} href={`/dashboard/parent/fees`}>
                  School fees <ArrowRight size={14} />
                </Link>
                <Link className={styles.secondaryButton} href={`/dashboard/parent/attendance`}>
                  Attendance <CalendarDays size={14} />
                </Link>
              </div>
            </article>
          ))}
        </section>
      )}

      <footer className={styles.footerNote}>Great Achievers International Schools · Parent Portal</footer>
    </main>
  );
}
