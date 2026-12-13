
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, CalendarDays, CheckCircle2, Clock3, Loader2, XCircle } from "lucide-react";
import api from "@/lib/api";
import styles from "../portal.module.css";

interface StudentInfo {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  admissionNumber: string;
}

interface AttendanceRecord {
  _id: string;
  date: string;
  status: "present" | "absent" | "late" | "excused";
  remarks?: string;
  studentId: StudentInfo | string;
  classId?: { name: string; level?: string; arm?: string } | string;
}

interface Summary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  attendanceRate: number;
}

const studentName = (student: AttendanceRecord["studentId"]) =>
  typeof student === "string"
    ? "Student"
    : [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" ");

export default function ParentAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [summary, setSummary] = useState<Summary>({
    total: 0, present: 0, absent: 0, late: 0, excused: 0, attendanceRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [studentFilter, setStudentFilter] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await api.get("/parent/attendance", {
          params: {
            ...(studentFilter !== "all" ? { studentId: studentFilter } : {}),
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
          },
        });

        if (!active) return;
        setRecords(response.data?.data?.records || []);
        setSummary(response.data?.data?.summary || {
          total: 0, present: 0, absent: 0, late: 0, excused: 0, attendanceRate: 0,
        });
      } catch (err: any) {
        if (active) setError(err.response?.data?.message || "Unable to load attendance.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => { active = false; };
  }, [studentFilter, from, to]);

  const students = useMemo(() => {
    const map = new Map<string, StudentInfo>();
    records.forEach((record) => {
      if (typeof record.studentId !== "string") {
        map.set(record.studentId._id, record.studentId);
      }
    });
    return [...map.values()];
  }, [records]);

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>STUDENT WELLBEING</span>
          <h1>Attendance</h1>
          <p>Monitor attendance records for your linked children.</p>
        </div>
        <Link href="/dashboard/parent/children" className={styles.secondaryButton}>
          My children <ArrowRight size={14} />
        </Link>
      </header>

      <section className={styles.stats}>
        <article className={styles.stat}>
          <div className={styles.statTop}>Attendance rate <span className={styles.statIcon}><Activity size={18} /></span></div>
          <strong>{summary.attendanceRate}%</strong>
          <small>Present and late records</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>Present <span className={styles.statIcon}><CheckCircle2 size={18} /></span></div>
          <strong>{summary.present}</strong>
          <small>Recorded as present</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>Absent <span className={styles.statIcon}><XCircle size={18} /></span></div>
          <strong>{summary.absent}</strong>
          <small>Recorded as absent</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>Late / Excused <span className={styles.statIcon}><Clock3 size={18} /></span></div>
          <strong>{summary.late + summary.excused}</strong>
          <small>{summary.late} late · {summary.excused} excused</small>
        </article>
      </section>

      {error && <div className={styles.error}>{error}</div>}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Attendance records</h2>
            <p>{summary.total} record(s) in the selected period</p>
          </div>
        </div>

        <div className={styles.toolbar}>
          <select className={styles.select} value={studentFilter} onChange={(e) => setStudentFilter(e.target.value)}>
            <option value="all">All children</option>
            {students.map((student) => (
              <option key={student._id} value={student._id}>
                {[student.firstName, student.lastName].filter(Boolean).join(" ")}
              </option>
            ))}
          </select>
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11 }}>
            From <input className={styles.dateInput} type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11 }}>
            To <input className={styles.dateInput} type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className={styles.loading}><Loader2 size={23} /> Loading attendance records...</div>
        ) : records.length === 0 ? (
          <div className={styles.empty}>
            <strong>No attendance records found</strong>
            Records will appear when the school marks attendance for your children.
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Student</th>
                  <th>Class</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    <td>{new Date(record.date).toLocaleDateString("en-NG", {
                      day: "numeric", month: "short", year: "numeric",
                    })}</td>
                    <td><strong>{studentName(record.studentId)}</strong></td>
                    <td>
                      {typeof record.classId === "object" && record.classId
                        ? record.classId.name
                        : "—"}
                    </td>
                    <td><span className={`${styles.status} ${styles[record.status]}`}>{record.status}</span></td>
                    <td>{record.remarks || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <footer className={styles.footerNote}>Attendance information is provided by the school.</footer>
    </main>
  );
}
