
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Pencil,
  ShieldCheck,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./reconciliation.module.css";

interface ReconciliationItem {
  action: "keep" | "rename" | "add" | "conflict";
  officialName: string;
  currentName?: string;
  classId?: string;
  level: string;
  arm: string;
  reason?: string;
}

interface Preview {
  plan: ReconciliationItem[];
  existingCount: number;
  officialCount: number;
  keepCount: number;
  renameCount: number;
  addCount: number;
  conflictCount: number;
}

export default function ClassReconciliationPage() {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadPreview = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await api.get(
        "/management/classes/reconciliation/preview",
      );

      setPreview(response.data.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to load the reconciliation preview.",
      );
    } finally {
      setLoading(false);
    }
  };

  const applyChanges = async () => {
    if (!preview || preview.conflictCount > 0) return;

    const confirmed = window.confirm(
      `Apply class reconciliation?\n\n` +
        `${preview.renameCount} existing classes will be updated.\n` +
        `${preview.addCount} new classes will be created.\n` +
        `Existing class IDs will be preserved.`,
    );

    if (!confirmed) return;

    setApplying(true);
    setError("");
    setMessage("");

    try {
      const response = await api.post(
        "/management/classes/reconciliation/apply",
      );

      setMessage(response.data.message || "Reconciliation completed.");
      await loadPreview();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          "Unable to apply class reconciliation.",
      );
    } finally {
      setApplying(false);
    }
  };

  const actionLabel = (action: ReconciliationItem["action"]) => {
    switch (action) {
      case "keep":
        return "Already correct";
      case "rename":
        return "Update existing";
      case "add":
        return "Create new";
      case "conflict":
        return "Needs review";
    }
  };

  return (
    <div className={styles.page}>
      <Link href="/dashboard/academic" className={styles.backLink}>
        <ArrowLeft size={17} />
        Academic Management
      </Link>

      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>ACADEMIC MANAGEMENT</span>
          <h1>Class reconciliation</h1>
          <p>
            Compare the selected school's classes against the official
            28-class register.
          </p>
        </div>

        <button
          className={styles.previewButton}
          onClick={loadPreview}
          disabled={loading || applying}
        >
          <RefreshCw size={17} className={loading ? styles.spin : ""} />
          {loading ? "Checking..." : "Generate preview"}
        </button>
      </div>

      <div className={styles.notice}>
        <ShieldCheck size={20} />
        <div>
          <strong>Existing records are preserved</strong>
          <p>
            The reconciliation updates existing class records in place.
            It does not delete classes or recreate student, teacher,
            attendance, or invoice records.
          </p>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {message && <div className={styles.success}>{message}</div>}

      {!preview && (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}>
            <RefreshCw size={25} />
          </div>
          <h3>Preview before making changes</h3>
          <p>
            Generate a preview to see which classes already match,
            which need updating, and which are missing.
          </p>
        </div>
      )}

      {preview && (
        <>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span>Official classes</span>
              <strong>{preview.officialCount}</strong>
            </div>
            <div className={styles.stat}>
              <span>Already correct</span>
              <strong>{preview.keepCount}</strong>
            </div>
            <div className={styles.stat}>
              <span>To update</span>
              <strong>{preview.renameCount}</strong>
            </div>
            <div className={styles.stat}>
              <span>To create</span>
              <strong>{preview.addCount}</strong>
            </div>
            <div className={styles.stat}>
              <span>Conflicts</span>
              <strong className={preview.conflictCount ? styles.danger : ""}>
                {preview.conflictCount}
              </strong>
            </div>
          </div>

          {preview.conflictCount > 0 && (
            <div className={styles.warning}>
              <AlertTriangle size={19} />
              <div>
                <strong>Resolve conflicts before applying</strong>
                <p>
                  One or more classes already use the required unique
                  school, level, and arm combination. No changes can
                  be applied until these are reviewed.
                </p>
              </div>
            </div>
          )}

          <div className={styles.tableCard}>
            <div className={styles.tableHeading}>
              <div>
                <h2>Reconciliation plan</h2>
                <p>{preview.plan.length} official class entries</p>
              </div>

              <button
                className={styles.applyButton}
                onClick={applyChanges}
                disabled={
                  applying ||
                  loading ||
                  preview.conflictCount > 0 ||
                  (preview.addCount === 0 && preview.renameCount === 0)
                }
              >
                <CheckCircle2 size={17} />
                {applying ? "Applying..." : "Apply changes"}
              </button>
            </div>

            <div className={styles.tableWrap}>
              <table>
                <thead>
                  <tr>
                    <th>Official class</th>
                    <th>Current database name</th>
                    <th>Level</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {preview.plan.map((item) => (
                    <tr key={item.officialName}>
                      <td className={styles.className}>
                        {item.officialName}
                      </td>
                      <td>{item.currentName || "—"}</td>
                      <td>{item.level}</td>
                      <td>
                        <span
                          className={`${styles.action} ${styles[item.action]}`}
                        >
                          {item.action === "add" && <Plus size={13} />}
                          {item.action === "rename" && <Pencil size={13} />}
                          {item.action === "keep" && (
                            <CheckCircle2 size={13} />
                          )}
                          {item.action === "conflict" && (
                            <AlertTriangle size={13} />
                          )}
                          {actionLabel(item.action)}
                        </span>
                        {item.reason && (
                          <p className={styles.reason}>{item.reason}</p>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
