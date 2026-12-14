"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import api from "@/lib/api";
import styles from "../finance.module.css";
import {
  extractClassId,
  getFeeCategory,
  normalizeFeeCategory,
} from "@/lib/feeTargeting";

interface ClassRef {
  _id: string;
  name: string;
  level: string;
  arm: string;
  isActive?: boolean;
}

interface FeeItem {
  title: string;
  amount: number;
  required: boolean;
}

interface FeeStructureForEdit {
  _id: string;
  name: string;
  level: string;
  feeCategory?: string;
  targetClassIds?: Array<string | { _id?: string; id?: string }>;
  academicSession: string;
  term: string;
  items: FeeItem[];
  allowInstallments?: boolean;
  isActive?: boolean;
}

interface FeeStructureModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassRef[];
  schoolId: string;
  editingFee?: FeeStructureForEdit | null;
  onSuccess: () => void;
}

interface FormState {
  name: string;
  selectedCategory: string;
  academicSession: string;
  term: string;
  allowInstallments: boolean;
  items: Array<{ title: string; amount: string; required: boolean }>;
}

const emptyForm: FormState = {
  name: "",
  selectedCategory: "",
  academicSession: "",
  term: "First Term",
  allowInstallments: false,
  items: [{ title: "Tuition Fee", amount: "", required: true }],
};

const activeClasses = (classes: ClassRef[]) =>
  classes.filter((classItem) => classItem.isActive !== false);

export default function FeeStructureModal({
  isOpen,
  onClose,
  classes,
  schoolId,
  editingFee = null,
  onSuccess,
}: FeeStructureModalProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState<FormState>(emptyForm);
  const [targetClassIds, setTargetClassIds] = useState<string[]>([]);

  const availableClasses = useMemo(() => activeClasses(classes), [classes]);

  const feeCategoriesList = useMemo(() => {
    const byNormalized = new Map<string, string>();

    availableClasses.forEach((classItem) => {
      const category = getFeeCategory(classItem.name);
      const key = normalizeFeeCategory(category);
      if (category && key && !byNormalized.has(key)) {
        byNormalized.set(key, category);
      }
    });

    return Array.from(byNormalized.values()).sort((a, b) =>
      a.localeCompare(b),
    );
  }, [availableClasses]);

  const classesForCategory = useMemo(() => {
    const category = normalizeFeeCategory(form.selectedCategory);
    if (!category) return [];

    return availableClasses.filter(
      (classItem) =>
        normalizeFeeCategory(getFeeCategory(classItem.name)) === category,
    );
  }, [availableClasses, form.selectedCategory]);

  const selectedTargets = useMemo(
    () =>
      classesForCategory.filter((classItem) =>
        targetClassIds.includes(String(classItem._id)),
      ),
    [classesForCategory, targetClassIds],
  );

  useEffect(() => {
    if (!isOpen) return;

    if (!editingFee) {
      setForm(emptyForm);
      setTargetClassIds([]);
      setError("");
      return;
    }

    const existingCategory = String(editingFee.feeCategory || "").trim();
    const canonicalCategory =
      feeCategoriesList.find(
        (category) =>
          normalizeFeeCategory(category) ===
          normalizeFeeCategory(existingCategory),
      ) || existingCategory;

    const savedIds = Array.isArray(editingFee.targetClassIds)
      ? editingFee.targetClassIds.map(extractClassId).filter(Boolean)
      : [];

    const matchingCategoryClasses = canonicalCategory
      ? availableClasses.filter(
          (classItem) =>
            normalizeFeeCategory(getFeeCategory(classItem.name)) ===
            normalizeFeeCategory(canonicalCategory),
        )
      : [];

    // For a legacy record that has a category but lacks target IDs, preselect
    // the classes that unambiguously belong to that category. A record with
    // neither field requires the administrator to choose a category.
    const nextTargetIds =
      savedIds.length > 0
        ? savedIds.filter((id) =>
            matchingCategoryClasses.some(
              (classItem) => String(classItem._id) === id,
            ),
          )
        : matchingCategoryClasses.map((classItem) => String(classItem._id));

    setForm({
      name: editingFee.name || "",
      selectedCategory: canonicalCategory,
      academicSession: editingFee.academicSession || "",
      term: editingFee.term || "First Term",
      allowInstallments: editingFee.allowInstallments === true,
      items:
        Array.isArray(editingFee.items) && editingFee.items.length > 0
          ? editingFee.items.map((item) => ({
              title: item.title || "",
              amount: String((Number(item.amount) || 0) / 100),
              required: item.required !== false,
            }))
          : [{ title: "Tuition Fee", amount: "", required: true }],
    });
    setTargetClassIds(nextTargetIds);
    setError("");
  }, [isOpen, editingFee, availableClasses, feeCategoriesList]);

  const changeCategory = (category: string) => {
    setForm((current) => ({ ...current, selectedCategory: category }));
    const matching = availableClasses
      .filter(
        (classItem) =>
          normalizeFeeCategory(getFeeCategory(classItem.name)) ===
          normalizeFeeCategory(category),
      )
      .map((classItem) => String(classItem._id));

    // Selecting a category initially targets all active classes in that
    // category. Administrators can uncheck any class they do not want.
    setTargetClassIds(matching);
  };

  const toggleTargetClass = (classId: string, checked: boolean) => {
    setTargetClassIds((current) =>
      checked
        ? Array.from(new Set([...current, classId]))
        : current.filter((id) => id !== classId),
    );
  };

  const canSave = Boolean(
    form.name.trim() &&
      form.selectedCategory &&
      form.academicSession.trim() &&
      ["First Term", "Second Term", "Third Term"].includes(form.term) &&
      selectedTargets.length > 0 &&
      form.items.length > 0 &&
      form.items.every(
        (item) =>
          item.title.trim() &&
          item.amount.trim() !== "" &&
          Number.isFinite(Number(item.amount)) &&
          Number.isSafeInteger(Math.round(Number(item.amount) * 100)) &&
          Number(item.amount) >= 0,
      ),
  );

  const resetAndClose = () => {
    if (saving) return;
    setError("");
    setForm(emptyForm);
    setTargetClassIds([]);
    onClose();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!canSave || saving) return;

    setSaving(true);
    setError("");

    try {
      if (!schoolId) throw new Error("Select a school before saving.");
      if (!form.selectedCategory) throw new Error("Select a fee category.");
      if (selectedTargets.length === 0) {
        throw new Error("Select at least one target class.");
      }

      const selectedLevels = Array.from(
        new Set(
          selectedTargets.map((classItem) =>
            String(classItem.level || "").trim(),
          ),
        ),
      );

      if (selectedLevels.length !== 1 || !selectedLevels[0]) {
        throw new Error(
          "All selected target classes must belong to the same academic level.",
        );
      }

      const items = form.items.map((item) => {
        const amount = Math.round(Number(item.amount) * 100);
        if (!Number.isSafeInteger(amount)) {
          throw new Error("A fee amount is outside the supported range.");
        }

        return {
          title: item.title.trim(),
          amount,
          required: item.required,
        };
      });

      const payload = {
        name: form.name.trim(),
        level: selectedLevels[0],
        feeCategory: form.selectedCategory,
        targetClassIds: selectedTargets.map((classItem) => classItem._id),
        academicSession: form.academicSession.trim(),
        term: form.term,
        allowInstallments: form.allowInstallments,
        items,
      };

      if (editingFee?._id) {
        await api.put(
          `/management/fee-structures/${editingFee._id}`,
          payload,
          { headers: { "x-school-id": schoolId } },
        );
      } else {
        await api.post("/management/fee-structures", payload, {
          headers: { "x-school-id": schoolId },
        });
      }

      onSuccess();
      setForm(emptyForm);
      setTargetClassIds([]);
      onClose();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          `Unable to ${editingFee ? "update" : "create"} fee structure.`,
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className={styles.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) resetAndClose();
      }}
    >
      <section className={styles.modal}>
        <div className={styles.modalHeading}>
          <div>
            <span className={styles.eyebrow}>
              {editingFee ? "UPDATE FEE SCHEDULE" : "NEW FEE SCHEDULE"}
            </span>
            <h2>{editingFee ? "Edit fee structure" : "Create fee structure"}</h2>
          </div>
          <button
            type="button"
            className={styles.close}
            onClick={resetAndClose}
            disabled={saving}
            aria-label="Close"
          >
            <X />
          </button>
        </div>

        {error && (
          <div className={styles.alertError} style={{ marginBottom: 15 }}>
            {error}
          </div>
        )}

        <form className={styles.form} onSubmit={submit}>
          <label>
            Fee structure name
            <input
              required
              maxLength={160}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              placeholder="e.g. JSS 2 Third Term Fees"
            />
          </label>

          <label>
            Fee category
            <select
              required
              value={form.selectedCategory}
              onChange={(event) => changeCategory(event.target.value)}
            >
              <option value="">Select a category...</option>
              {feeCategoriesList.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          {form.selectedCategory && (
            <div>
              <div className={styles.sectionLabel}>
                Target classes ({selectedTargets.length} selected)
              </div>
              {classesForCategory.length === 0 ? (
                <div className={styles.alertError}>
                  No active classes match this fee category in the selected
                  school.
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: 8,
                  }}
                >
                  {classesForCategory.map((classItem) => (
                    <label
                      key={classItem._id}
                      className={styles.checkLabel}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "9px 11px",
                        border: "1px solid var(--border, #e5e7eb)",
                        borderRadius: 10,
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={targetClassIds.includes(
                          String(classItem._id),
                        )}
                        onChange={(event) =>
                          toggleTargetClass(
                            String(classItem._id),
                            event.target.checked,
                          )
                        }
                      />
                      {classItem.name}
                    </label>
                  ))}
                </div>
              )}
              {selectedTargets.length === 0 && (
                <small>
                  Select at least one class. The structure cannot be saved
                  without target classes.
                </small>
              )}
            </div>
          )}

          <div className={styles.formRow}>
            <label>
              Academic session
              <input
                required
                maxLength={30}
                value={form.academicSession}
                onChange={(event) =>
                  setForm({ ...form, academicSession: event.target.value })
                }
                placeholder="e.g. 2026/2027"
              />
            </label>
            <label>
              Term
              <select
                required
                value={form.term}
                onChange={(event) =>
                  setForm({ ...form, term: event.target.value })
                }
              >
                <option>First Term</option>
                <option>Second Term</option>
                <option>Third Term</option>
              </select>
            </label>
          </div>

          <div className={styles.sectionLabel}>Fee items</div>
          {form.items.map((item, index) => (
            <div className={styles.feeItemForm} key={index}>
              <label>
                Item title
                <input
                  required
                  maxLength={120}
                  value={item.title}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      items: current.items.map((value, itemIndex) =>
                        itemIndex === index
                          ? { ...value, title: event.target.value }
                          : value,
                      ),
                    }))
                  }
                />
              </label>
              <label>
                Amount (₦)
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.amount}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      items: current.items.map((value, itemIndex) =>
                        itemIndex === index
                          ? { ...value, amount: event.target.value }
                          : value,
                      ),
                    }))
                  }
                />
              </label>
              <label className={styles.checkLabel}>
                <input
                  type="checkbox"
                  checked={item.required}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      items: current.items.map((value, itemIndex) =>
                        itemIndex === index
                          ? { ...value, required: event.target.checked }
                          : value,
                      ),
                    }))
                  }
                />{" "}
                Required
              </label>
              {form.items.length > 1 && (
                <button
                  type="button"
                  className={styles.removeItem}
                  onClick={() =>
                    setForm((current) => ({
                      ...current,
                      items: current.items.filter(
                        (_value, itemIndex) => itemIndex !== index,
                      ),
                    }))
                  }
                >
                  Remove
                </button>
              )}
            </div>
          ))}

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              setForm((current) => ({
                ...current,
                items: [
                  ...current.items,
                  { title: "", amount: "", required: true },
                ],
              }))
            }
          >
            <Plus size={15} /> Add fee item
          </button>

          <label className={styles.checkLabel}>
            <input
              type="checkbox"
              checked={form.allowInstallments}
              onChange={(event) =>
                setForm({
                  ...form,
                  allowInstallments: event.target.checked,
                })
              }
            />{" "}
            Allow installment payments
          </label>

          <button
            type="submit"
            className={styles.primaryButton}
            disabled={saving || !canSave}
          >
            {saving ? (
              <>
                <Loader2 size={16} className={styles.spin} /> Saving...
              </>
            ) : editingFee ? (
              "Save changes"
            ) : (
              "Save fee structure"
            )}
          </button>
        </form>
      </section>
    </div>
  );
}
