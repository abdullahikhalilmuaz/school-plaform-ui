"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Award, CalendarDays, GraduationCap, Loader2, RefreshCw } from "lucide-react";
import api from "@/lib/api";

type StudentInfo = {
  firstName: string;
  middleName?: string;
  lastName: string;
  admissionNumber?: string;
};

type ExaminationInfo = {
  id: string;
  title: string;
  subject?: { name?: string; code?: string } | null;
  session?: { name?: string } | null;
  term?: { name?: string; term?: string } | null;
  totalMarks: number;
  objectiveWeight?: number;
  theoryWeight?: number;
  objectiveMaximum?: number;
  writtenMaximum?: number;
};

type PublishedResult = {
  id: string;
  student?: StudentInfo | null;
  examination: ExaminationInfo;
  objectiveScore: number;
  theoryScore?: number;
  writtenContribution?: number;
  writtenMark?: number | null;
  writtenMaximumMarks?: number;
  totalScore: number;
  percentage: number;
  submittedAt?: string;
  published: boolean;
};

const number = (value: unknown) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const nameOf = (student?: StudentInfo | null) =>
  [student?.firstName, student?.middleName, student?.lastName].filter(Boolean).join(" ") || "Student";

const dateLabel = (value?: string) => {
  if (!value) return "Not available";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleString();
};

const subjectLabel = (subject?: ExaminationInfo["subject"]) =>
  subject?.name || subject?.code || "Subject";

const periodLabel = (exam: ExaminationInfo) =>
  [exam.session?.name, exam.term?.name || exam.term?.term]
    .filter(Boolean)
    .join(" · ") || "Academic period not specified";

export default function ParentExaminationResultsPage() {
  const [results, setResults] = useState<PublishedResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const response = await api.get("/parent/results");
      const rows = response.data?.data;
      setResults(Array.isArray(rows) ? rows : []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load published examination results.");
      setResults([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <main style={{ maxWidth: 1050, margin: "0 auto", padding: "28px 18px 60px", color: "#172033" }}>
      <Link href="/dashboard/parent" style={{ display: "inline-flex", alignItems: "center", gap: 7, color: "#7c3aed", textDecoration: "none", fontWeight: 700, marginBottom: 20 }}>
        <ArrowLeft size={16} /> Parent overview
      </Link>

      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
        <div>
          <p style={{ margin: "0 0 6px", color: "#7c3aed", fontWeight: 800, letterSpacing: 1, fontSize: 11 }}>PARENT PORTAL</p>
          <h1 style={{ margin: 0, fontSize: 28 }}>Published Examination Results</h1>
          <p style={{ color: "#64748b", margin: "8px 0 0" }}>View the released CBT and written assessment scores for children linked to your parent account.</p>
        </div>
        <button type="button" onClick={() => void load(true)} disabled={loading || refreshing} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 9, background: "#fff", color: "#334155", fontWeight: 700, cursor: "pointer" }}>
          {loading || refreshing ? <Loader2 size={16} /> : <RefreshCw size={16} />} Refresh
        </button>
      </header>

      {error && <div role="alert" style={{ padding: 13, marginBottom: 16, background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 9 }}>{error}</div>}

      {loading ? (
        <div style={{ padding: 32, textAlign: "center", color: "#64748b" }}><Loader2 size={22} /> Loading published results...</div>
      ) : results.length === 0 ? (
        <section style={{ padding: 32, borderRadius: 14, border: "1px solid #e5e7eb", background: "#fff", textAlign: "center" }}>
          <GraduationCap size={32} color="#7c3aed" />
          <h2 style={{ fontSize: 18, marginBottom: 7 }}>No published results yet</h2>
          <p style={{ color: "#64748b", margin: 0 }}>Results will appear here after the school completes marking and publishes an examination. Unpublished scores are not shown.</p>
          <Link href="/dashboard/parent/children" style={{ display: "inline-flex", alignItems: "center", gap: 7, marginTop: 17, color: "#7c3aed", fontWeight: 800, textDecoration: "none" }}>View linked children <ArrowRight size={15} /></Link>
        </section>
      ) : (
        <section style={{ display: "grid", gap: 15 }}>
          {results.map((result) => {
            const exam = result.examination;
            const totalMarks = number(exam?.totalMarks) || 100;
            const objectiveMaximum = number(exam?.objectiveMaximum ?? (totalMarks * number(exam?.objectiveWeight ?? 50) / 100));
            const writtenMaximum = number(exam?.writtenMaximum ?? (totalMarks * number(exam?.theoryWeight ?? 50) / 100));
            const writtenContribution = number(result.writtenContribution ?? result.theoryScore);
            const totalScore = number(result.totalScore);
            const percentage = Math.max(0, Math.min(100, number(result.percentage)));
            const student = nameOf(result.student);

            return (
              <article key={result.id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 19, boxShadow: "0 6px 20px rgba(31, 22, 51, 0.04)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <h2 style={{ margin: 0, fontSize: 18 }}>{exam?.title || "Examination"}</h2>
                      <span style={{ background: "#dcfce7", color: "#166534", borderRadius: 20, padding: "4px 9px", fontSize: 10, fontWeight: 800 }}>PUBLISHED</span>
                    </div>
                    <p style={{ color: "#64748b", margin: "7px 0 3px", fontSize: 13 }}>{subjectLabel(exam?.subject)} · {periodLabel(exam)}</p>
                    <p style={{ color: "#475569", margin: 0, fontSize: 13 }}><strong>{student}</strong>{result.student?.admissionNumber ? ` · ${result.student.admissionNumber}` : ""}</p>
                    <small style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#64748b", marginTop: 8 }}><CalendarDays size={13} /> Submitted: {dateLabel(result.submittedAt)}</small>
                  </div>
                  <div style={{ minWidth: 135, padding: "12px 15px", background: "#f5f0ff", borderRadius: 11, textAlign: "right" }}>
                    <small style={{ color: "#6d28d9", fontWeight: 800 }}>FINAL SCORE</small>
                    <div style={{ color: "#5b21b6", fontSize: 27, fontWeight: 900, lineHeight: 1.2 }}>{totalScore.toLocaleString()} / {totalMarks.toLocaleString()}</div>
                    <strong style={{ color: "#6d28d9", fontSize: 13 }}>{percentage.toFixed(2)}%</strong>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, marginTop: 17 }}>
                  <div style={{ border: "1px solid #ede9fe", background: "#faf8ff", borderRadius: 10, padding: 12 }}>
                    <small style={{ color: "#64748b" }}>CBT contribution</small>
                    <div style={{ fontSize: 20, fontWeight: 850, marginTop: 4 }}>{number(result.objectiveScore).toLocaleString()} / {objectiveMaximum.toLocaleString()}</div>
                    <small style={{ color: "#64748b" }}>{number(exam?.objectiveWeight ?? 50)}% of final score</small>
                  </div>
                  <div style={{ border: "1px solid #ede9fe", background: "#faf8ff", borderRadius: 10, padding: 12 }}>
                    <small style={{ color: "#64748b" }}>Written contribution</small>
                    <div style={{ fontSize: 20, fontWeight: 850, marginTop: 4 }}>{writtenContribution.toLocaleString()} / {writtenMaximum.toLocaleString()}</div>
                    <small style={{ color: "#64748b" }}>{number(exam?.theoryWeight ?? 50)}% of final score</small>
                  </div>
                  {result.writtenMark !== null && result.writtenMark !== undefined && (
                    <div style={{ border: "1px solid #e2e8f0", background: "#f8fafc", borderRadius: 10, padding: 12 }}>
                      <small style={{ color: "#64748b" }}>Teacher's written paper mark</small>
                      <div style={{ fontSize: 20, fontWeight: 850, marginTop: 4 }}>{number(result.writtenMark).toLocaleString()} / {number(result.writtenMaximumMarks || 100).toLocaleString()}</div>
                      <small style={{ color: "#64748b" }}>Raw mark before weighting</small>
                    </div>
                  )}
                </div>

                <div style={{ height: 8, background: "#eee8f8", borderRadius: 20, overflow: "hidden", marginTop: 17 }}>
                  <div style={{ width: `${percentage}%`, height: "100%", background: "#7c3aed", borderRadius: 20 }} />
                </div>
              </article>
            );
          })}
        </section>
      )}

      <footer style={{ color: "#94a3b8", fontSize: 12, textAlign: "center", marginTop: 24 }}>Only results published by the school are displayed here.</footer>
    </main>
  );
}