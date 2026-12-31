
"use client";

import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Printer,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";
import api from "@/lib/api";

type ExamCodeRow = {
  id: string;
  studentName: string;
  admissionNumber: string;
  code: string | null;
  status: "Used" | "Unused" | "Revoked";
  issuedAt: string;
  usedAt: string | null;
  needsReissue: boolean;
};

type ExamData = {
  _id: string;
  title: string;
  status: string;
};

export default function ExaminationCodesPage() {
  const params = useParams();
  const id = String(params.id);

  const [exam, setExam] = useState<ExamData | null>(null);
  const [codes, setCodes] = useState<ExamCodeRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCodes = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(`/examinations/${id}/codes`);
      setExam(response.data.data.examination);
      setCodes(response.data.data.codes || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Could not load examination access codes.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadCodes();
  }, [loadCodes]);

  const filteredCodes = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return codes;

    return codes.filter((row) =>
      [row.studentName, row.admissionNumber, row.code || "", row.status]
        .join(" ")
        .toLowerCase()
        .includes(term),
    );
  }, [codes, search]);

  const escapeCsv = (value: unknown) =>
    `"${String(value ?? "").replaceAll('"', '""')}"`;

  const downloadCsv = () => {
    const rows = [
      ["Student", "Admission Number", "Examination Code", "Status"],
      ...filteredCodes.map((row) => [
        row.studentName,
        row.admissionNumber,
        row.code || "REISSUE REQUIRED",
        row.status,
      ]),
    ];

    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `examination-codes-${id}.csv`;
    anchor.click();

    URL.revokeObjectURL(url);
  };

  const stats = {
    total: codes.length,
    unused: codes.filter((row) => row.status === "Unused").length,
    used: codes.filter((row) => row.status === "Used").length,
    missing: codes.filter((row) => row.needsReissue).length,
  };

  return (
    <main
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "28px 18px 60px",
        color: "#172033",
      }}
    >
      <Link
        href="/dashboard/examinations"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          color: "#7c3aed",
          textDecoration: "none",
          fontWeight: 700,
          fontSize: 13,
          marginBottom: 22,
        }}
      >
        <ArrowLeft size={16} />
        Back to examinations
      </Link>

      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: 15,
          marginBottom: 22,
        }}
      >
        <div>
          <p
            style={{
              color: "#7c3aed",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 1,
            }}
          >
            EXAMINATION ADMINISTRATION
          </p>
          <h1 style={{ fontSize: 25, margin: "5px 0" }}>
            Student Examination Codes
          </h1>
          <p style={{ color: "#64748b", fontSize: 13, margin: 0 }}>
            {exam?.title || "Loading examination..."}
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button onClick={() => void loadCodes()} style={secondaryButton}>
            <RefreshCw size={15} />
            Refresh
          </button>
          <button
            onClick={downloadCsv}
            disabled={!codes.length}
            style={primaryButton}
          >
            <Download size={15} />
            Export CSV
          </button>
          <button onClick={() => window.print()} style={secondaryButton}>
            <Printer size={15} />
            Print
          </button>
        </div>
      </header>

      {error && <div style={errorBox}>{error}</div>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
          gap: 12,
          marginBottom: 20,
        }}
      >
        {[
          ["Total codes", stats.total],
          ["Unused", stats.unused],
          ["Used", stats.used],
          ["Require reissue", stats.missing],
        ].map(([label, value]) => (
          <div key={String(label)} style={statCard}>
            <span style={{ color: "#64748b", fontSize: 12 }}>{label}</span>
            <strong style={{ fontSize: 25, display: "block", marginTop: 7 }}>
              {value}
            </strong>
          </div>
        ))}
      </div>

      {stats.missing > 0 && (
        <div style={warningBox}>
          <ShieldCheck size={18} />
          <div>
            <strong>Some older codes cannot be recovered.</strong>
            <p style={{ margin: "5px 0 0", fontSize: 13 }}>
              {stats.missing} code(s) were issued before encrypted storage was
              introduced. Use Issue Student Codes again to replace these legacy
              codes.
            </p>
          </div>
        </div>
      )}

      <section style={panel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
            marginBottom: 16,
          }}
        >
          <div>
            <h2 style={{ fontSize: 17, margin: 0 }}>Issued student codes</h2>
            <p style={{ color: "#64748b", fontSize: 12, margin: "5px 0 0" }}>
              <Users size={13} style={{ display: "inline", marginRight: 5 }} />
              {filteredCodes.length} records
            </p>
          </div>

          <div style={{ position: "relative", minWidth: 230 }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: 11,
                top: 11,
                color: "#94a3b8",
              }}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student or code..."
              style={searchInput}
            />
          </div>
        </div>

        {loading ? (
          <p style={{ color: "#64748b", padding: 20 }}>
            Loading examination codes...
          </p>
        ) : filteredCodes.length === 0 ? (
          <div style={{ textAlign: "center", padding: 35, color: "#64748b" }}>
            <Users size={30} />
            <p>No examination codes found.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f8fafc", textAlign: "left" }}>
                  {[
                    "Student",
                    "Admission number",
                    "Examination code",
                    "Status",
                    "Issued",
                  ].map((heading) => (
                    <th key={heading} style={tableHead}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredCodes.map((row) => (
                  <tr key={row.id}>
                    <td style={tableCell}>
                      <strong>{row.studentName}</strong>
                    </td>
                    <td style={tableCell}>{row.admissionNumber || "—"}</td>
                    <td style={tableCell}>
                      {row.code ? (
                        <code
                          style={{
                            background: "#f3e8ff",
                            color: "#6b21a8",
                            padding: "6px 9px",
                            borderRadius: 6,
                            fontWeight: 800,
                            letterSpacing: 1,
                          }}
                        >
                          {row.code}
                        </code>
                      ) : (
                        <span style={{ color: "#b45309", fontSize: 12 }}>
                          Legacy code — reissue required
                        </span>
                      )}
                    </td>
                    <td style={tableCell}>
                      <span
                        style={{
                          ...statusPill,
                          background:
                            row.status === "Used"
                              ? "#dcfce7"
                              : row.status === "Revoked"
                                ? "#fee2e2"
                                : "#fef3c7",
                          color:
                            row.status === "Used"
                              ? "#166534"
                              : row.status === "Revoked"
                                ? "#991b1b"
                                : "#92400e",
                        }}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td style={tableCell}>
                      {new Date(row.issuedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p style={{ color: "#64748b", fontSize: 12, marginTop: 15 }}>
        Examination codes are confidential. Only authorised school
        administrators can access this page.
      </p>
    </main>
  );
}

const primaryButton: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  border: 0,
  borderRadius: 8,
  padding: "10px 14px",
  background: "#7c3aed",
  color: "#fff",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryButton: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 7,
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: "10px 14px",
  background: "#fff",
  color: "#334155",
  fontWeight: 700,
  cursor: "pointer",
};

const statCard: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 12,
  padding: 17,
};

const panel: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: 14,
  padding: 18,
};

const tableHead: React.CSSProperties = {
  padding: "13px 12px",
  color: "#64748b",
  fontSize: 11,
  textTransform: "uppercase",
  whiteSpace: "nowrap",
};

const tableCell: React.CSSProperties = {
  padding: "14px 12px",
  borderTop: "1px solid #f1f5f9",
  fontSize: 13,
  whiteSpace: "nowrap",
};

const searchInput: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #e2e8f0",
  borderRadius: 8,
  padding: "10px 12px 10px 35px",
  outline: "none",
};

const statusPill: React.CSSProperties = {
  display: "inline-block",
  padding: "5px 9px",
  borderRadius: 20,
  fontSize: 11,
  fontWeight: 800,
};

const errorBox: React.CSSProperties = {
  background: "#fef2f2",
  color: "#b91c1c",
  border: "1px solid #fecaca",
  borderRadius: 9,
  padding: 13,
  marginBottom: 15,
};

const warningBox: React.CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "flex-start",
  background: "#fffbeb",
  color: "#92400e",
  border: "1px solid #fde68a",
  borderRadius: 10,
  padding: 14,
  marginBottom: 18,
};
