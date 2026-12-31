"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ClipboardCheck, Loader2, RefreshCw } from "lucide-react";
import api from "@/lib/api";

type ExaminationRow = {
  _id: string;
  title: string;
  status: string;
  durationMinutes?: number;
  questionCount?: number;
  totalMarks?: number;
  subjectId?: string | { name?: string; code?: string };
  classIds?: Array<string | { name?: string; level?: string; arm?: string }>;
  objectiveWeight?: number;
  theoryWeight?: number;
};

function extractExaminations(response: any): ExaminationRow[] {
  const candidates = [
    response?.data?.data,
    response?.data?.data?.data,
    response?.data?.examinations,
  ];
  return candidates.find(Array.isArray) || [];
}

function subjectName(value: ExaminationRow["subjectId"]): string {
  if (!value) return "Subject not specified";
  if (typeof value === "string") return "Subject";
  return value.name || value.code || "Subject";
}

function classNames(value: ExaminationRow["classIds"]): string {
  if (!Array.isArray(value) || value.length === 0) return "No classes listed";
  return value
    .map((item) => typeof item === "string" ? "Class" : item.name || "Class")
    .join(", ");
}

function statusStyle(status: string): React.CSSProperties {
  const normalized = status.toLowerCase();
  if (normalized === "published") return { background: "#dcfce7", color: "#166534" };
  if (normalized === "active") return { background: "#ede9fe", color: "#6d28d9" };
  if (normalized === "closed") return { background: "#e2e8f0", color: "#334155" };
  return { background: "#fef3c7", color: "#92400e" };
}

export default function ExaminationMarkingCenterPage() {
  const [examinations, setExaminations] = useState<ExaminationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const response = await api.get("/examinations");
      setExaminations(extractExaminations(response));
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load examinations.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 18px 60px", color: "#172033" }}>
      <Link href="/dashboard/examinations" style={{ color: "#7c3aed", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 7, fontWeight: 700, marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to examinations
      </Link>

      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
        <div>
          <p style={{ color: "#7c3aed", letterSpacing: 1, fontSize: 11, fontWeight: 800, margin: "0 0 6px" }}>ACADEMIC MODULE</p>
          <h1 style={{ fontSize: 28, margin: 0 }}>Examination Marking Center</h1>
          <p style={{ color: "#64748b", margin: "8px 0 0" }}>Choose an examination to review submitted students and enter their written assessment marks.</p>
        </div>
        <button type="button" onClick={() => void load(true)} disabled={refreshing || loading} style={{ border: "1px solid #e2e8f0", borderRadius: 9, padding: "10px 14px", background: "#fff", color: "#334155", display: "inline-flex", gap: 8, alignItems: "center", fontWeight: 700, cursor: "pointer" }}>
          {refreshing || loading ? <Loader2 size={16} /> : <RefreshCw size={16} />} Refresh
        </button>
      </header>

      {error && <div role="alert" style={{ padding: 13, borderRadius: 9, border: "1px solid #fecaca", background: "#fef2f2", color: "#b91c1c", marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div style={{ padding: 30, textAlign: "center", color: "#64748b" }}><Loader2 size={22} /> Loading examinations...</div>
      ) : examinations.length === 0 ? (
        <section style={{ padding: 30, background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, textAlign: "center" }}>
          <ClipboardCheck size={28} color="#7c3aed" />
          <h2 style={{ fontSize: 18 }}>No examinations found</h2>
          <p style={{ color: "#64748b" }}>Create an examination first. It will appear here for marking after students submit their attempts.</p>
        </section>
      ) : (
        <section style={{ display: "grid", gap: 13 }}>
          {examinations.map((exam) => (
            <article key={exam._id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 13, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", boxShadow: "0 5px 18px rgba(31, 22, 51, 0.04)" }}>
              <div style={{ minWidth: 220, flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9, flexWrap: "wrap" }}>
                  <h2 style={{ fontSize: 17, margin: 0 }}>{exam.title}</h2>
                  <span style={{ ...statusStyle(exam.status), padding: "4px 9px", borderRadius: 20, fontSize: 11, fontWeight: 800, textTransform: "capitalize" }}>{exam.status}</span>
                </div>
                <p style={{ color: "#64748b", fontSize: 13, margin: "7px 0 3px" }}>{subjectName(exam.subjectId)} · {classNames(exam.classIds)}</p>
                <small style={{ color: "#64748b" }}>{exam.questionCount ?? "—"} questions · {exam.totalMarks ?? "—"} total marks · {exam.durationMinutes ?? "—"} minutes</small>
              </div>
              <Link href={`/dashboard/examinations/marking?exam=${encodeURIComponent(exam._id)}`} style={{ display: "inline-flex", alignItems: "center", gap: 8, borderRadius: 9, background: exam.status.toLowerCase() === "published" ? "#166534" : "#7c3aed", color: "#fff", padding: "10px 14px", fontWeight: 800, textDecoration: "none", fontSize: 13 }}>
                {exam.status.toLowerCase() === "published" ? "View published results" : "Open marking"} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}