"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { X, Loader2, AlertCircle, CheckSquare } from "lucide-react";
import api from "@/lib/api";
import styles from "../finance.module.css";
import {
  FeeStructureTarget,
  ClassOption,
  StudentOption,
  resolveTargetClassIds,
  getEligibleClasses,
  getEligibleStudents,
} from "@/lib/feeTargeting";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  fees: FeeStructureTarget[];
  classes: ClassOption[];
  students?: StudentOption[];
  schoolId: string;
  onSuccess: (message: string) => void;
}

type TargetMode = "session" | "classes" | "student";

type GenerationJobProgress = {
  jobId: string;
  status: "queued" | "running" | "completed" | "completed_with_errors" | "failed";
  total: number;
  processed: number;
  generated: number;
  skipped: number;
  failed: number;
  pending: number;
  percentage: number;
  lastError?: string | null;
};

type GenerationJobItem = {
  _id: string;
  admissionNumber?: string;
  studentName: string;
  status: "pending" | "generated" | "skipped" | "failed";
  reason?: string;
  error?: string;
  attempts: number;
};
const initialForm = {
  academicSession: "",
  term: "",
  targetMode: "session" as TargetMode,
  classIds: [] as string[],
  studentId: "",
  dueDate: "",
  notes: "",
};

const termOrder = ["First Term", "Second Term", "Third Term"];

export default function GenerateInvoiceModal({
  isOpen,
  onClose,
  fees,
  classes,
  schoolId,
  onSuccess,
}: Props) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(initialForm);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [jobProgress, setJobProgress] = useState<GenerationJobProgress | null>(null);
  const [jobLoading, setJobLoading] = useState(false);
  const [reportItems, setReportItems] = useState<GenerationJobItem[]>([]);
  const [reportStatus, setReportStatus] = useState("all");
  const [reportSearch, setReportSearch] = useState("");
  const [reportPage, setReportPage] = useState(1);
  const [reportPages, setReportPages] = useState(1);
  const [reportTotal, setReportTotal] = useState(0);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportDownloading, setReportDownloading] = useState(false);

  const availableFees = useMemo(
    () => fees.filter((fee) => fee.isActive !== false),
    [fees],
  );

  const sessions = useMemo(
    () =>
      Array.from(
        new Set(
          availableFees
            .map((fee) => String(fee.academicSession || "").trim())
            .filter(Boolean),
        ),
      ).sort((left, right) => right.localeCompare(left)),
    [availableFees],
  );

  const terms = useMemo(() => {
    const values = Array.from(
      new Set(
        availableFees
          .filter((fee) => fee.academicSession === form.academicSession)
          .map((fee) => String(fee.term || "").trim())
          .filter(Boolean),
      ),
    );
    return values.sort((left, right) => {
      const leftIndex = termOrder.indexOf(left);
      const rightIndex = termOrder.indexOf(right);
      if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
      if (leftIndex === -1) return 1;
      if (rightIndex === -1) return -1;
      return leftIndex - rightIndex;
    });
  }, [availableFees, form.academicSession]);

  const selectedFees = useMemo(
    () =>
      availableFees.filter(
        (fee) =>
          fee.academicSession === form.academicSession && fee.term === form.term,
      ),
    [availableFees, form.academicSession, form.term],
  );

  const eligibleClassIds = useMemo(
    () =>
      Array.from(
        new Set(
          selectedFees.flatMap((fee) => resolveTargetClassIds(fee, classes)),
        ),
      ),
    [selectedFees, classes],
  );

  const eligibleClasses = useMemo(
    () => getEligibleClasses(classes, eligibleClassIds),
    [classes, eligibleClassIds],
  );

  const classKey = eligibleClasses.map((classItem) => classItem._id).join(",");
  const eligibleClassSet = useMemo(
    () => new Set(eligibleClassIds),
    [eligibleClassIds],
  );

  useEffect(() => {
    if (!isOpen) return;
    setForm(initialForm);
    setError("");
    setStudents([]);
  }, [isOpen, schoolId]);

  // Load persisted student outcomes for this generation job.
  useEffect(() => {
    const jobId = jobProgress?.jobId;

    if (!isOpen || !jobId) {
      setReportItems([]);
      setReportTotal(0);
      return;
    }

    let active = true;
    setReportLoading(true);

    api.get(`/finance/invoices/generation-jobs/${jobId}/items`, {
      headers: { "x-school-id": schoolId },
      params: {
        page: reportPage,
        limit: 20,
        ...(reportStatus !== "all" ? { status: reportStatus } : {}),
        ...(reportSearch.trim() ? { search: reportSearch.trim() } : {}),
      },
    })
      .then((response) => {
        if (!active) return;

        setReportItems(
          Array.isArray(response.data?.data) ? response.data.data : [],
        );
        setReportTotal(Number(response.data?.pagination?.total || 0));
        setReportPages(Number(response.data?.pagination?.pages || 1));
      })
      .catch((requestError: any) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load the student generation report.",
          );
        }
      })
      .finally(() => {
        if (active) setReportLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    isOpen,
    jobProgress?.jobId,
    reportPage,
    reportStatus,
    reportSearch,
    jobProgress?.processed,
    schoolId,
  ]);
  // Recover the latest saved generation job for the selected session and term.
  useEffect(() => {
    if (!isOpen || !form.academicSession || !form.term || !schoolId) {
      setJobProgress(null);
      setJobLoading(false);
      return;
    }

    let active = true;
    setJobProgress(null);
    setJobLoading(true);

    api.get("/finance/invoices/generation-jobs/latest", {
      headers: { "x-school-id": schoolId },
      params: {
        academicSession: form.academicSession,
        term: form.term,
      },
    })
      .then((response) => {
        if (active) {
          setJobProgress(response.data?.data || null);
        }
      })
      .catch((requestError: any) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to recover the previous invoice-generation job.",
          );
        }
      })
      .finally(() => {
        if (active) setJobLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, form.academicSession, form.term, schoolId]);

  // Poll the persistent job status. The server continues working if this modal closes.
  useEffect(() => {
    const jobId = jobProgress?.jobId;

    if (
      !isOpen ||
      !jobId ||
      !["queued", "running"].includes(jobProgress.status)
    ) {
      return;
    }

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      try {
        const response = await api.get(
          `/finance/invoices/generation-jobs/${jobId}`,
          { headers: { "x-school-id": schoolId } },
        );

        const next = response.data?.data;

        if (!active || !next) return;

        setJobProgress(next);

        if (["queued", "running"].includes(next.status)) {
          timer = setTimeout(poll, 2000);
        }
      } catch {
        // Keep checking after temporary network or database errors.
        if (active) timer = setTimeout(poll, 5000);
      }
    };

    timer = setTimeout(poll, 1000);

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [isOpen, jobProgress?.jobId, jobProgress?.status, schoolId]);
  useEffect(() => {
    let active = true;
    setStudents([]);

    if (
      !isOpen ||
      form.targetMode !== "student" ||
      !form.academicSession ||
      !form.term ||
      !classKey ||
      !schoolId
    ) {
      setLoadingStudents(false);
      return;
    }

    const loadStudents = async () => {
      setLoadingStudents(true);
      setError("");

      try {
        const allStudents: StudentOption[] = [];

        for (const classId of classKey.split(",")) {
          let page = 1;
          let pages = 1;

          do {
            const response = await api.get("/management/students", {
              headers: { "x-school-id": schoolId },
              params: { classId, page, limit: 100 },
            });

            const rows = response.data?.data || [];
            if (Array.isArray(rows)) allStudents.push(...rows);
            pages = Math.max(1, Number(response.data?.pagination?.pages || 1));
            page += 1;
          } while (page <= pages);
        }

        if (active) {
          const uniqueStudents = Array.from(
            new Map(allStudents.map((student) => [student._id, student])).values(),
          );
          setStudents(getEligibleStudents(uniqueStudents, eligibleClassSet));
        }
      } catch (requestError: any) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load students for the selected session and term.",
          );
        }
      } finally {
        if (active) setLoadingStudents(false);
      }
    };

    void loadStudents();

    return () => {
      active = false;
    };
  }, [
    isOpen,
    form.targetMode,
    form.academicSession,
    form.term,
    classKey,
    schoolId,
    eligibleClassSet,
  ]);

  const jobActive = Boolean(jobProgress && ["queued", "running"].includes(jobProgress.status));

  const downloadJobReport = async () => {
    const jobId = jobProgress?.jobId;
    if (!jobId || reportDownloading) return;

    setReportDownloading(true);

    try {
      const allItems: GenerationJobItem[] = [];
      let page = 1;
      let pages = 1;

      do {
        const response = await api.get(
          `/finance/invoices/generation-jobs/${jobId}/items`,
          {
            headers: { "x-school-id": schoolId },
            params: {
              page,
              limit: 100,
              ...(reportStatus !== "all" ? { status: reportStatus } : {}),
              ...(reportSearch.trim() ? { search: reportSearch.trim() } : {}),
            },
          },
        );

        const rows = response.data?.data || [];
        if (Array.isArray(rows)) allItems.push(...rows);

        pages = Math.max(
          1,
          Number(response.data?.pagination?.pages || 1),
        );
        page += 1;
      } while (page <= pages);

      const columns = [
        "Student",
        "Admission Number",
        "Status",
        "Reason",
        "Error",
        "Attempts",
      ];

      const csvCell = (value: unknown) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

      const csv = [
        columns,
        ...allItems.map((item) => [
          item.studentName,
          item.admissionNumber,
          item.status,
          item.reason,
          item.error,
          item.attempts,
        ]),
      ]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");

      const blob = new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `invoice-generation-${jobId}-report.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to download the student generation report.",
      );
    } finally {
      setReportDownloading(false);
    }
  };

  const retryFailedTasks = async () => {
    const jobId = jobProgress?.jobId;
    if (!jobId || reportLoading) return;

    setReportLoading(true);
    setError("");

    try {
      await api.post(
        `/finance/invoices/generation-jobs/${jobId}/retry`,
        {},
        { headers: { "x-school-id": schoolId } },
      );

      const response = await api.get(
        `/finance/invoices/generation-jobs/${jobId}`,
        { headers: { "x-school-id": schoolId } },
      );

      if (response.data?.data) {
        setJobProgress(response.data.data);
      }

      setReportStatus("all");
      setReportPage(1);
      onSuccess("Failed invoice tasks have been queued for retry.");
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to retry failed invoice tasks.",
      );
    } finally {
      setReportLoading(false);
    }
  };
  const canGenerate = Boolean(
    !jobActive && !jobLoading &&
    form.academicSession &&
      form.term &&
      selectedFees.length > 0 &&
      (form.targetMode === "session"
        ? eligibleClasses.length > 0
        : form.targetMode === "classes"
          ? form.classIds.length > 0 &&
            form.classIds.every((id) => eligibleClassSet.has(id))
          : students.some((student) => student._id === form.studentId)),
  );

  const close = () => {
    if (saving) return;
    setForm(initialForm);
    setError("");
    setStudents([]);
    onClose();
  };

  const updateSession = (academicSession: string) => {
    setForm((current) => ({
      ...current,
      academicSession,
      term: "",
      classIds: [],
      studentId: "",
    }));
    setStudents([]);
    setError("");
  };

  const updateTerm = (term: string) => {
    setForm((current) => ({
      ...current,
      term,
      classIds: [],
      studentId: "",
    }));
    setStudents([]);
    setError("");
  };

  const toggleClass = (classId: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      classIds: checked
        ? [...new Set([...current.classIds, classId])]
        : current.classIds.filter((id) => id !== classId),
    }));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canGenerate || saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await api.post(
        "/finance/invoices/generate-bulk",
        {
          academicSession: form.academicSession,
          term: form.term,
          targetMode: form.targetMode,
          ...(form.targetMode === "classes"
            ? { classIds: form.classIds }
            : form.targetMode === "student"
              ? { studentId: form.studentId }
              : {}),
          ...(form.dueDate ? { dueDate: form.dueDate } : {}),
          ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
        },
        { headers: { "x-school-id": schoolId } },
      );

      const data = response.data?.data || {};
      const jobId = String(data.jobId || "");

      if (!jobId) {
        throw new Error("The server did not return an invoice-generation job ID.");
      }

      const totalStudents = Number(data.totalStudents || 0);
      const skipped = Number(data.skipped || 0);
      const queued = Number(data.queued || 0);

      setJobProgress({
        jobId,
        status: data.status || "queued",
        total: totalStudents,
        processed: skipped,
        generated: 0,
        skipped,
        failed: 0,
        pending: queued,
        percentage: totalStudents > 0
          ? Math.floor((skipped / totalStudents) * 100)
          : 100,
      });

      onSuccess(
        `Invoice generation job started for ${totalStudents} students. Progress will update automatically.`,
      );
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message || "Unable to generate invoices.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const hasNoFeeRules = Boolean(
    form.academicSession && form.term && selectedFees.length === 0,
  );

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <section className={styles.modal}>
        <div className={styles.modalHeading}>
          <div>
            <span className={styles.eyebrow}>BILLING</span>
            <h2>Generate student invoices</h2>
            <p style={{ margin: "6px 0 0", color: "#777184", fontSize: 12 }}>
              Generate invoices from the saved fee structures for a session and term.
            </p>
          </div>

          <button
            type="button"
            className={styles.close}
            onClick={close}
            disabled={saving}
            aria-label="Close"
          >
            <X />
          </button>
        </div>

        {error && (
          <div className={styles.alertError}>
            <AlertCircle size={16} /> <span>{error}</span>
          </div>
        )}

        {jobLoading && (
          <p style={{ padding: "10px 18px", color: "#777184", fontSize: 12 }}>
            Checking saved invoice-generation progress...
          </p>
        )}

        {jobProgress && (
          <section
            aria-live="polite"
            style={{
              margin: "14px 18px 0",
              padding: 14,
              borderRadius: 12,
              border: "1px solid #e9e3f0",
              background: "#faf7ff",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <strong style={{ color: "#443653", fontSize: 13 }}>
                Invoice generation progress
              </strong>
              <strong style={{ color: "#7628c7", fontSize: 13 }}>
                {jobProgress.percentage}%
              </strong>
            </div>

            <div
              role="progressbar"
              aria-label="Invoice generation progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={jobProgress.percentage}
              style={{
                height: 10,
                background: "#e9e0f3",
                borderRadius: 20,
                overflow: "hidden",
                marginTop: 10,
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${jobProgress.percentage}%`,
                  background: "#9333ea",
                  borderRadius: 20,
                  transition: "width 400ms ease",
                }}
              />
            </div>

            <p style={{ margin: "9px 0", color: "#777184", fontSize: 12 }}>
              {jobProgress.processed} of {jobProgress.total} students processed.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 9,
                fontSize: 12,
                color: "#594477",
              }}
            >
              <span>Created: <strong>{jobProgress.generated}</strong></span>
              <span>Skipped: <strong>{jobProgress.skipped}</strong></span>
              <span>Failed: <strong>{jobProgress.failed}</strong></span>
              <span>Remaining: <strong>{jobProgress.pending}</strong></span>
            </div>

            <p style={{ margin: "10px 0 0", color: "#777184", fontSize: 11 }}>
              Status: {jobProgress.status.replaceAll("_", " ")}
            </p>

            {jobActive && (
              <p style={{ margin: "7px 0 0", color: "#594477", fontSize: 11 }}>
                Processing continues on the server, even when you close this window.
              </p>
            )}

            {jobProgress.lastError && (
              <p style={{ margin: "8px 0 0", color: "#b42318", fontSize: 11 }}>
                Latest issue: {jobProgress.lastError}
              </p>
            )}

            {(jobProgress.status === "completed_with_errors" ||
              jobProgress.status === "failed") && (
              <p style={{ margin: "8px 0 0", color: "#b45309", fontSize: 11 }}>
                Some students need attention. Their results are saved in the generation report.
              </p>
            )}
          </section>
        )}
        {jobProgress && (
          <section
            style={{
              margin: "14px 18px",
              padding: 14,
              border: "1px solid #e9e3f0",
              borderRadius: 12,
              background: "#fff",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              <strong style={{ color: "#443653", fontSize: 13 }}>
                Student generation report
              </strong>

              <button
                type="button"
                onClick={downloadJobReport}
                disabled={reportDownloading || reportLoading}
                style={{
                  border: "1px solid #e4d5f4",
                  borderRadius: 8,
                  padding: "7px 10px",
                  background: "#faf7ff",
                  color: "#7628c7",
                  cursor: "pointer",
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {reportDownloading ? "Preparing CSV..." : "Download CSV"}
              </button>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) minmax(110px, 0.55fr)",
                gap: 8,
                marginTop: 12,
              }}
            >
              <input
                type="search"
                value={reportSearch}
                placeholder="Search name, admission number or reason..."
                onChange={(event) => {
                  setReportSearch(event.target.value);
                  setReportPage(1);
                }}
                style={{
                  minWidth: 0,
                  padding: 9,
                  border: "1px solid #e9e3f0",
                  borderRadius: 8,
                  fontSize: 11,
                }}
              />

              <select
                value={reportStatus}
                onChange={(event) => {
                  setReportStatus(event.target.value);
                  setReportPage(1);
                }}
                style={{
                  minWidth: 0,
                  padding: 9,
                  border: "1px solid #e9e3f0",
                  borderRadius: 8,
                  fontSize: 11,
                }}
              >
                <option value="all">All outcomes</option>
                <option value="generated">Generated</option>
                <option value="skipped">Skipped</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>
            </div>

            <p style={{ color: "#777184", fontSize: 11, margin: "9px 0" }}>
              {reportLoading
                ? "Loading student results..."
                : `${reportTotal} matching student result(s)`}
            </p>

            {reportItems.length > 0 ? (
              <div style={{ display: "grid", gap: 8 }}>
                {reportItems.map((item) => (
                  <div
                    key={item._id}
                    style={{
                      padding: 9,
                      border: "1px solid #f0ebf4",
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <strong style={{ color: "#443653" }}>
                        {item.studentName}
                      </strong>
                      <span style={{ color: "#7628c7", fontWeight: 700 }}>
                        {item.status.replaceAll("_", " ")}
                      </span>
                    </div>

                    <p style={{ color: "#777184", margin: "4px 0 0" }}>
                      Admission No: {item.admissionNumber || "Not recorded"}
                    </p>

                    {(item.reason || item.error) && (
                      <p
                        style={{
                          color: item.status === "failed" ? "#b42318" : "#777184",
                          margin: "4px 0 0",
                          lineHeight: 1.5,
                        }}
                      >
                        {item.reason || item.error}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              !reportLoading && (
                <p style={{ color: "#777184", fontSize: 11 }}>
                  No student results match these filters.
                </p>
              )
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 12,
                gap: 8,
              }}
            >
              <button
                type="button"
                disabled={reportPage <= 1 || reportLoading}
                onClick={() => setReportPage((page) => Math.max(1, page - 1))}
                style={{
                  padding: "7px 10px",
                  border: "1px solid #e9e3f0",
                  borderRadius: 8,
                  background: "#fff",
                  fontSize: 11,
                }}
              >
                Previous
              </button>

              <span style={{ color: "#777184", fontSize: 11 }}>
                Page {reportPage} of {reportPages}
              </span>

              <button
                type="button"
                disabled={reportPage >= reportPages || reportLoading}
                onClick={() =>
                  setReportPage((page) => Math.min(reportPages, page + 1))
                }
                style={{
                  padding: "7px 10px",
                  border: "1px solid #e9e3f0",
                  borderRadius: 8,
                  background: "#fff",
                  fontSize: 11,
                }}
              >
                Next
              </button>
            </div>

            {(jobProgress.status === "completed_with_errors" ||
              jobProgress.status === "failed") &&
              jobProgress.failed > 0 && (
                <button
                  type="button"
                  onClick={retryFailedTasks}
                  disabled={reportLoading}
                  style={{
                    width: "100%",
                    marginTop: 12,
                    padding: 10,
                    border: 0,
                    borderRadius: 8,
                    background: "#7628c7",
                    color: "#fff",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {reportLoading ? "Queuing retry..." : "Retry failed students"}
                </button>
              )}
          </section>
        )}
        <form className={styles.form} onSubmit={submit}>
          <label>
            Academic session
            <select
              required
              value={form.academicSession}
              onChange={(event) => updateSession(event.target.value)}
            >
              <option value="">Select academic session</option>
              {sessions.map((session) => (
                <option key={session} value={session}>
                  {session}
                </option>
              ))}
            </select>
          </label>

          <label>
            Term
            <select
              required
              value={form.term}
              disabled={!form.academicSession || terms.length === 0}
              onChange={(event) => updateTerm(event.target.value)}
            >
              <option value="">Select term</option>
              {terms.map((term) => (
                <option key={term} value={term}>
                  {term}
                </option>
              ))}
            </select>
          </label>

          {hasNoFeeRules && (
            <div className={styles.alertError}>
              No active fee structures were found for this session and term.
              Missing term prices must be configured before invoices can be generated.
            </div>
          )}

          <label>
            Generate for
            <select
              value={form.targetMode}
              disabled={!form.academicSession || !form.term || selectedFees.length === 0}
              onChange={(event) => {
                setForm((current) => ({
                  ...current,
                  targetMode: event.target.value as TargetMode,
                  classIds: [],
                  studentId: "",
                }));
                setStudents([]);
                setError("");
              }}
            >
              <option value="session">Entire school â€” all eligible students</option>
              <option value="classes">Selected classes</option>
              <option value="student">Individual student</option>
            </select>
          </label>

          {form.targetMode === "session" && form.academicSession && form.term && (
            <div
              style={{
                padding: "11px 13px",
                borderRadius: 10,
                background: "#faf7ff",
                border: "1px solid #f0e7ff",
                color: "#594477",
                fontSize: 12,
                lineHeight: 1.5,
              }}
            >
              Invoices will be created for every active student who has an
              applicable fee structure. Students without an applicable fee rule
              and existing invoices will be skipped.
            </div>
          )}

          {form.targetMode === "classes" && (
            <fieldset
              disabled={!form.academicSession || !form.term || eligibleClasses.length === 0}
              style={{
                minWidth: 0,
                margin: 0,
                padding: 12,
                border: "1px solid #e9e3f0",
                borderRadius: 11,
              }}
            >
              <legend style={{ padding: "0 5px", color: "#443653", fontSize: 13, fontWeight: 700 }}>
                Select classes
              </legend>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 9 }}>
                <small style={{ color: "#777184" }}>
                  {form.classIds.length} of {eligibleClasses.length} selected
                </small>
                <button
                  type="button"
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      classIds:
                        current.classIds.length === eligibleClasses.length
                          ? []
                          : eligibleClasses.map((item) => item._id),
                    }))
                  }
                  style={{ border: 0, background: "transparent", color: "#7628c7", fontSize: 12, fontWeight: 700, cursor: "pointer" }}
                >
                  {form.classIds.length === eligibleClasses.length ? "Clear all" : "Select all"}
                </button>
              </div>
              {eligibleClasses.length ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
                    gap: 8,
                    maxHeight: 190,
                    overflowY: "auto",
                    paddingRight: 3,
                  }}
                >
                  {eligibleClasses.map((classItem) => (
                    <label
                      key={classItem._id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "9px 10px",
                        border: `1px solid ${form.classIds.includes(classItem._id) ? "#c9a8ef" : "#eee9f3"}`,
                        borderRadius: 9,
                        background: form.classIds.includes(classItem._id) ? "#faf6ff" : "#fff",
                        cursor: "pointer",
                        fontSize: 12,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={form.classIds.includes(classItem._id)}
                        onChange={(event) => toggleClass(classItem._id, event.target.checked)}
                      />
                      <span>{classItem.name}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <small>No classes have fee structures for this term.</small>
              )}
            </fieldset>
          )}

          {form.targetMode === "student" && (
            <label>
              Student
              <select
                required
                value={form.studentId}
                disabled={loadingStudents || students.length === 0}
                onChange={(event) =>
                  setForm((current) => ({ ...current, studentId: event.target.value }))
                }
              >
                <option value="">
                  {loadingStudents
                    ? "Loading students..."
                    : students.length
                      ? "Select student"
                      : "No students found in classes with fee structures"}
                </option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.firstName} {student.lastName} â€” {student.admissionNumber || "No admission number"}
                  </option>
                ))}
              </select>
              {!loadingStudents && form.academicSession && form.term && students.length === 0 && (
                <small>No active students were found in classes with fee structures for this term.</small>
              )}
            </label>
          )}

          <label>
            Due date (optional)
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) =>
                setForm((current) => ({ ...current, dueDate: event.target.value }))
              }
            />
          </label>

          <label>
            Notes (optional)
            <textarea
              rows={3}
              maxLength={1000}
              value={form.notes}
              onChange={(event) =>
                setForm((current) => ({ ...current, notes: event.target.value }))
              }
            />
          </label>

          <div style={{ display: "flex", alignItems: "flex-start", gap: 8, color: "#777184", fontSize: 11, lineHeight: 1.5 }}>
            <CheckSquare size={15} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>
              Optional fee items are excluded by default. Existing invoices are
              not duplicated; students without an applicable fee rule are skipped.
            </span>
          </div>

          <button
            type="submit"
            className={styles.primaryButton}
            disabled={saving || !canGenerate}
          >
            {saving ? (
              <>
                <Loader2 size={16} className={styles.spin} /> Generating...
              </>
            ) : jobActive ? (
              "Generation in progress"
            ) : (
              "Generate invoices"
            )}
          </button>
        </form>
      </section>
    </div>
  );
}




