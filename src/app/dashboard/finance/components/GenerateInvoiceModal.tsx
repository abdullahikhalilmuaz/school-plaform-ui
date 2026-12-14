"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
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

const initialForm = {
  feeStructureId: "",
  target: "class" as "class" | "student",
  classId: "",
  studentId: "",
  dueDate: "",
  notes: "",
};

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

  useEffect(() => {
    if (!isOpen) return;
    setForm(initialForm);
    setError("");
    setStudents([]);
  }, [isOpen, schoolId]);

  const selectedFee =
    fees.find((fee) => fee._id === form.feeStructureId) || null;

  const eligibleClasses = useMemo(
    () =>
      getEligibleClasses(classes, resolveTargetClassIds(selectedFee, classes)),
    [selectedFee, classes],
  );

  const classKey = eligibleClasses.map((classItem) => classItem._id).join(",");

  useEffect(() => {
    let active = true;
    setStudents([]);

    if (!isOpen || form.target !== "student" || !classKey || !schoolId) {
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

            allStudents.push(...(response.data?.data || []));
            pages = Math.max(1, Number(response.data?.pagination?.pages || 1));
            page += 1;
          } while (page <= pages);
        }

        if (active) {
          setStudents(
            getEligibleStudents(allStudents, new Set(classKey.split(","))),
          );
        }
      } catch (requestError: any) {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load students for these classes.",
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
  }, [isOpen, form.target, classKey, schoolId]);

  const canGenerate = Boolean(
    selectedFee &&
    (form.target === "class"
      ? eligibleClasses.some((classItem) => classItem._id === form.classId)
      : students.some((student) => student._id === form.studentId)),
  );

  const close = () => {
    if (saving) return;
    setForm(initialForm);
    setError("");
    setStudents([]);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canGenerate || saving) return;

    setSaving(true);
    setError("");

    try {
      const response = await api.post(
        "/finance/invoices/generate",
        {
          feeStructureId: form.feeStructureId,
          ...(form.target === "class"
            ? { classId: form.classId }
            : { studentId: form.studentId }),
          ...(form.dueDate ? { dueDate: form.dueDate } : {}),
          ...(form.notes.trim() ? { notes: form.notes.trim() } : {}),
        },
        { headers: { "x-school-id": schoolId } },
      );

      const skipped = Number(response.data?.data?.skipped || 0);
      const message = response.data?.message || "Invoice generation completed.";

      onSuccess(
        `${message}${
          skipped
            ? ` ${skipped} student(s) skipped because an invoice already exists for this fee structure.`
            : ""
        }`,
      );

      setForm(initialForm);
      onClose();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message || "Unable to generate invoices.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const hasMissingTargets = Boolean(
    selectedFee && eligibleClasses.length === 0,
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

        <form className={styles.form} onSubmit={submit}>
          <label>
            Fee structure
            <select
              required
              value={form.feeStructureId}
              onChange={(event) => {
                setError("");
                setForm({
                  ...form,
                  feeStructureId: event.target.value,
                  classId: "",
                  studentId: "",
                });
                setStudents([]);
              }}
            >
              <option value="">Select fee structure</option>
              {fees
                .filter((fee) => fee.isActive !== false)
                .map((fee) => (
                  <option key={fee._id} value={fee._id}>
                    {fee.name} — {fee.feeCategory || fee.level} / {fee.term}
                  </option>
                ))}
            </select>
          </label>

          {hasMissingTargets && (
            <div className={styles.alertError}>
              This fee structure has no valid target classes. Open the Fee
              structures tab, select Edit on this fee structure, choose its
              category and target classes, then save it.
            </div>
          )}

          <label>
            Generate for
            <select
              value={form.target}
              onChange={(event) =>
                setForm({
                  ...form,
                  target: event.target.value as "class" | "student",
                  classId: "",
                  studentId: "",
                })
              }
            >
              <option value="class">Entire class</option>
              <option value="student">Individual student</option>
            </select>
          </label>

          {form.target === "class" ? (
            <label>
              Class
              <select
                required
                value={form.classId}
                disabled={eligibleClasses.length === 0}
                onChange={(event) =>
                  setForm({ ...form, classId: event.target.value })
                }
              >
                <option value="">Select class</option>
                {eligibleClasses.map((classItem) => (
                  <option key={classItem._id} value={classItem._id}>
                    {classItem.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label>
              Student
              <select
                required
                value={form.studentId}
                disabled={loadingStudents || students.length === 0}
                onChange={(event) =>
                  setForm({ ...form, studentId: event.target.value })
                }
              >
                <option value="">
                  {loadingStudents ? "Loading students..." : "Select student"}
                </option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.firstName} {student.lastName} —{" "}
                    {student.admissionNumber}
                  </option>
                ))}
              </select>
              {!loadingStudents &&
                form.feeStructureId &&
                eligibleClasses.length > 0 &&
                students.length === 0 && (
                  <small>No active students were found in these classes.</small>
                )}
            </label>
          )}

          <label>
            Due date (optional)
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) =>
                setForm({ ...form, dueDate: event.target.value })
              }
            />
          </label>

          <label>
            Notes (optional)
            <textarea
              rows={3}
              value={form.notes}
              onChange={(event) =>
                setForm({ ...form, notes: event.target.value })
              }
            />
          </label>

          <button
            type="submit"
            className={styles.primaryButton}
            disabled={saving || !canGenerate}
          >
            {saving ? (
              <>
                <Loader2 size={16} className={styles.spin} /> Generating...
              </>
            ) : (
              "Generate invoices"
            )}
          </button>
        </form>
      </section>
    </div>
  );
}
