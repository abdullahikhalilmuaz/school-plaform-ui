"use client";
import { isCoreSchoolFeeTitle } from "@/lib/feeItems";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Sparkles,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./FeeTemplateManager.module.css";

interface ClassRef {
  _id: string;
  name: string;
  level: string;
  arm?: string;
  isActive?: boolean;
}

interface SessionRef {
  _id: string;
  name: string;
  isActive?: boolean;
}

interface EditableItem {
  title: string;
  amount: string;
  required: boolean;
}

interface EditableEntry {
  _id?: string;
  feeCategory: string;
  term: string;
  studentEligibility: "all" | "newly_admitted" | "continuing_students";
  targetClassIds: string[];
  items: EditableItem[];
  allowInstallments: boolean;
}

interface EditableDiscount {
  term: string;
  amount: string;
}

interface Props {
  schoolId: string;
  schoolName: string;
  schoolCode: string;
  classes: ClassRef[];
  onClose: () => void;
  onSuccess: () => void;
}

const TERMS = ["First Term", "Second Term", "Third Term"];
const idOf = (value: any): string =>
  typeof value === "string" ? value : String(value?._id || value?.id || "");

const getFeeCategory = (className: string): string | null => {
  const name = (className || "").toLowerCase().replace(/\s+/g, " ").trim();
  if (/^smart a1$/.test(name) || /^smart 1b$/.test(name)) return "Smart One";
  if (/^smart 2[abc]$/.test(name)) return "Smart Two";
  if (/^smart basic 1(?:\s*[ab])?$/.test(name)) return "Smart Basic 1";
  if (/^smart basic 2(?:\s*[a-z])?$/.test(name)) return "Smart Basic 2";
  const primary = name.match(/^primary\s*(\d+)(?:\s*[a-z])?$/);
  if (primary) return `Primary ${primary[1]}`;
  const jss = name.match(/^jss\s*(\d+)(?:\s*[a-z])?$/);
  if (jss) return `JSS ${jss[1]}`;
  const secondary = name.match(/^s{2,3}\s*(\d+)\s*(art|science)$/);
  if (secondary) {
    const department = secondary[2][0].toUpperCase() + secondary[2].slice(1);
    return `SSS ${secondary[1]} ${department}`;
  }
  const kg = name.match(/^kg\s*(\d+)$/);
  if (kg) return `KG ${kg[1]}`;
  return null;
};

const toEditableEntry = (entry: any): EditableEntry => ({
  _id: entry._id,
  feeCategory: String(entry.feeCategory || ""),
  term: String(entry.term || "First Term"),
  studentEligibility:
    entry.studentEligibility === "newly_admitted" ||
    entry.studentEligibility === "continuing_students"
      ? entry.studentEligibility
      : "all",
  targetClassIds: Array.isArray(entry.targetClassIds)
    ? entry.targetClassIds.map(idOf).filter(Boolean)
    : [],
  items: Array.isArray(entry.items)
    ? entry.items.map((item: any) => ({
        title: String(item.title || ""),
        amount: String((Number(item.amount) || 0) / 100),
        required: isCoreSchoolFeeTitle(item.title) || item.required !== false,
      }))
    : [],
  allowInstallments: entry.allowInstallments === true,
});

export default function FeeTemplateManager({
  schoolId,
  schoolName,
  schoolCode,
  classes,
  onClose,
  onSuccess,
}: Props) {
  const [name, setName] = useState("Official School Fee Schedule");
  const [sourceLabel, setSourceLabel] = useState("");
  const [entries, setEntries] = useState<EditableEntry[]>([]);
  const [discounts, setDiscounts] = useState<EditableDiscount[]>(
    TERMS.map((term) => ({ term, amount: "0" })),
  );
  const [sessions, setSessions] = useState<SessionRef[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [templateExists, setTemplateExists] = useState(false);
  const [savedSignature, setSavedSignature] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newTerm, setNewTerm] = useState("First Term");
  const [newEligibility, setNewEligibility] = useState<
    "all" | "newly_admitted" | "continuing_students"
  >("all");

  const headers = useMemo(
    () => ({ headers: { "x-school-id": schoolId } }),
    [schoolId],
  );
  const activeClasses = useMemo(
    () => classes.filter((item) => item.isActive !== false),
    [classes],
  );

  const categories = useMemo(
    () =>
      Array.from(
        new Set(
          activeClasses
            .map((item) => getFeeCategory(item.name))
            .filter(Boolean) as string[],
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [activeClasses],
  );

  const currentSignature = useMemo(
    () => JSON.stringify({ name, sourceLabel, entries, discounts }),
    [name, sourceLabel, entries, discounts],
  );
  const hasUnsavedChanges =
    templateExists && currentSignature !== savedSignature;

  const load = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    setError("");
    try {
      const [templateResponse, sessionResponse] = await Promise.all([
        api.get("/management/fee-templates", headers),
        api.get("/academic/sessions", headers),
      ]);
      const template = templateResponse.data?.data;
      const sessionRows = Array.isArray(sessionResponse.data?.data)
        ? sessionResponse.data.data
        : [];
      setSessions(
        sessionRows.filter((item: SessionRef) => item.isActive !== false),
      );
      setSelectedSessionId((current) =>
        sessionRows.some((item: SessionRef) => item._id === current)
          ? current
          : sessionRows.find((item: any) => item.isCurrent)?._id ||
            sessionRows[0]?._id ||
            "",
      );

      if (template) {
        const loadedName = template.name || "Official School Fee Schedule";
        const loadedSourceLabel = template.sourceLabel || "";
        const persistedEntries: EditableEntry[] = (template.entries || []).map(
          toEditableEntry,
        );
        const persistedSignatureEntries = persistedEntries.map((entry) => ({
          ...entry,
          targetClassIds: [...entry.targetClassIds].sort(),
        }));
        const loadedEntries = persistedEntries.map((entry) => {
          const matchingClassIds = activeClasses
            .filter(
              (classItem) =>
                getFeeCategory(classItem.name) === entry.feeCategory,
            )
            .map((classItem) => classItem._id)
            .sort();
          const legacyClassIds = entry.targetClassIds.filter((id) =>
            activeClasses.some((classItem) => classItem._id === id),
          );
          return {
            ...entry,
            targetClassIds:
              matchingClassIds.length > 0
                ? matchingClassIds
                : legacyClassIds.sort(),
          };
        });
        const loadedDiscounts = TERMS.map((term) => {
          const match = (template.holidayDiscounts || []).find(
            (item: any) => item.term === term,
          );
          return { term, amount: String((Number(match?.amount) || 0) / 100) };
        });
        setTemplateExists(true);
        setName(loadedName);
        setSourceLabel(loadedSourceLabel);
        setEntries(loadedEntries);
        setDiscounts(loadedDiscounts);
        setSavedSignature(
          JSON.stringify({
            name: loadedName,
            sourceLabel: loadedSourceLabel,
            entries: persistedSignatureEntries,
            discounts: loadedDiscounts,
          }),
        );
      } else {
        const loadedName = "Official School Fee Schedule";
        const loadedDiscounts = TERMS.map((term) => ({ term, amount: "0" }));
        setTemplateExists(false);
        setEntries([]);
        setName(loadedName);
        setSourceLabel("");
        setDiscounts(loadedDiscounts);
        setSavedSignature("");
      }
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load fee template settings.",
      );
    } finally {
      setLoading(false);
    }
  }, [schoolId, headers, activeClasses]);

  useEffect(() => {
    void load();
  }, [load]);

  const inferredScheduleKey = useMemo(() => {
    const identity = `${schoolCode} ${schoolName}`.toLowerCase();
    if (identity.includes("zango")) return "ZANGO";
    if (identity.includes("daura")) return "DAURA";
    return "";
  }, [schoolCode, schoolName]);

  const addConfirmedDauraFirstTermCharges = () => {
    if (inferredScheduleKey !== "DAURA") return;

    type PresetItem = { title: string; amount: number; required: boolean };
    type PresetRule = {
      feeCategory: string;
      studentEligibility: EditableEntry["studentEligibility"];
      items: PresetItem[];
      allowInstallments: boolean;
    };

    const optionalAdditions: Record<
      string,
      Array<{ title: string; amount: number }>
    > = {
      "Smart One": [
        { title: "Books", amount: 16500 },
        { title: "Uniform", amount: 12000 },
        { title: "Sports Wear", amount: 8500 },
      ],
      "Smart Two": [
        { title: "Books", amount: 16500 },
        { title: "Uniform", amount: 12000 },
        { title: "Sports Wear", amount: 8500 },
      ],
      "Smart Basic 1": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 13000 },
        { title: "Sports Wear", amount: 8500 },
      ],
      "Smart Basic 2": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 13000 },
        { title: "Sports Wear", amount: 8500 },
      ],
      "Primary 1": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 13000 },
        { title: "Sports Wear", amount: 8500 },
      ],
      "Primary 2": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 13000 },
        { title: "Sports Wear", amount: 8500 },
      ],
      "Primary 3": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "Primary 4": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      // Interim editable defaults for secondary classes, copied from the
      // higher Primary 3/4 schedule until Daura confirms separate prices.
      "JSS 1": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "JSS 2": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "JSS 3": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "SSS 1 Science": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "SSS 1 Art": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "SSS 2 Science": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "SSS 2 Art": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "SSS 3 Science": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
      "SSS 3 Art": [
        { title: "Books", amount: 13500 },
        { title: "Uniform", amount: 14000 },
        { title: "Sports Wear", amount: 9000 },
      ],
    };

    // Use the saved Second-Term rates first, falling back to Third Term. This
    // keeps First-Term tuition aligned with the school's current template and
    // preserves the Senior Science/Art price distinction.
    const categoriesToPrepare = Array.from(
      new Set(
        entries
          .filter((entry) => entry.term === "Second Term" || entry.term === "Third Term")
          .map((entry) => entry.feeCategory),
      ),
    );

    if (!categoriesToPrepare.length) {
      setError("No Second- or Third-Term fee rules were found. Save the current base fee schedule before preparing First Term.");
      return;
    }

    const existingFirstTerm = entries.filter((entry) => entry.term === "First Term");
    const preparedRules: EditableEntry[] = [];
    const matchedCategories = new Set<string>();
    const skippedCategories = new Set<string>();
    const reusedIds = new Set<string>();

    for (const feeCategory of categoriesToPrepare) {
      const source =
        entries.find((entry) => entry.term === "Second Term" && entry.feeCategory === feeCategory && entry.studentEligibility === "all") ||
        entries.find((entry) => entry.term === "Second Term" && entry.feeCategory === feeCategory) ||
        entries.find((entry) => entry.term === "Third Term" && entry.feeCategory === feeCategory && entry.studentEligibility === "all") ||
        entries.find((entry) => entry.term === "Third Term" && entry.feeCategory === feeCategory);

      if (!source) continue;

      const targetClassIds = activeClasses
        .filter((item) => getFeeCategory(item.name) === feeCategory)
        .map((item) => item._id)
        .sort();

      if (!targetClassIds.length) {
        skippedCategories.add(feeCategory);
        continue;
      }

      matchedCategories.add(feeCategory);

      const commonItems: PresetItem[] = source.items.map((item) => ({
        title: item.title.trim(),
        amount: Math.round(Number(item.amount || 0) * 100) / 100,
        required: item.title.trim().toLowerCase() === "tuition fee"
          ? true
          : item.title.trim().toLowerCase() === "islamiya fee"
            ? false
            : item.required,
      }));

      const hasItem = (title: string) =>
        commonItems.some((item) => item.title.trim().toLowerCase() === title.toLowerCase());

      // Islamiya remains available for the existing Smart groups at the known
      // N5,000 amount. It is never made compulsory by this preparation action.
      if (/^Smart (One|Two|Basic 1|Basic 2)$/.test(feeCategory) && !hasItem("Islamiya Fee")) {
        commonItems.push({ title: "Islamiya Fee", amount: 5000, required: false });
      }

      for (const addition of optionalAdditions[feeCategory] || []) {
        const current = commonItems.find(
          (item) => item.title.trim().toLowerCase() === addition.title.toLowerCase(),
        );
        if (current) {
          current.amount = addition.amount;
          current.required = false;
        } else {
          commonItems.push({ ...addition, required: false });
        }
      }

      // The school did not provide a universal cardigan price. Keep an
      // explicitly zero-valued Optional placeholder; it cannot inflate totals.
      if (!hasItem("Cardigan (size-based; amount to be set per pupil)")) {
        commonItems.push({
          title: "Cardigan (size-based; amount to be set per pupil)",
          amount: 0,
          required: false,
        });
      }

      const eligibilityRules: Array<{
        eligibility: EditableEntry["studentEligibility"];
        items: PresetItem[];
      }> = /^Primary [1-4]$/.test(feeCategory)
        ? [
            { eligibility: "continuing_students", items: commonItems },
            {
              eligibility: "newly_admitted",
              items: [
                ...commonItems.map((item) => ({ ...item })),
                { title: "Form Fee", amount: 1000, required: false },
              ],
            },
          ]
        : [{ eligibility: "all", items: commonItems }];

      for (const rule of eligibilityRules) {
        const priorRule = existingFirstTerm.find(
          (item) =>
            item.feeCategory === feeCategory &&
            item.studentEligibility === rule.eligibility &&
            Boolean(item._id) &&
            !reusedIds.has(item._id!),
        ) || existingFirstTerm.find(
          (item) =>
            item.feeCategory === feeCategory &&
            Boolean(item._id) &&
            !reusedIds.has(item._id!),
        );

        if (priorRule?._id) reusedIds.add(priorRule._id);

        preparedRules.push({
          ...(priorRule?._id ? { _id: priorRule._id } : {}),
          feeCategory,
          term: "First Term",
          studentEligibility: rule.eligibility,
          targetClassIds,
          items: rule.items.map((item) => ({
            title: item.title,
            amount: String(item.amount),
            required: isCoreSchoolFeeTitle(item.title) || item.required,
          })),
          allowInstallments: source.allowInstallments,
        });
      }
    }

    const retainedEntries = entries.filter(
      (entry) =>
        entry.term !== "First Term" || !matchedCategories.has(entry.feeCategory),
    );

    setEntries([...retainedEntries, ...preparedRules]);
    setSourceLabel((current) =>
      current.trim() || "Daura school-confirmed fee schedule and First-Term additions",
    );
    setError("");
    setNotice(
      `Prepared ${preparedRules.length} First-Term fee rules across ${matchedCategories.size} class categories. Tuition was copied from the saved Second/Third-Term template. Books, Uniform, Sports Wear, Islamiya, Form Fee and Cardigan are Optional by default; Form Fee applies only to new Primary admissions. JSS and SS use editable Primary 3/4 defaults for Books, Uniform and Sports Wear pending separate school prices. Cardigan remains a zero-valued size-based placeholder. Existing Second- and Third-Term rules were not changed.${skippedCategories.size ? ` No active classes matched: ${[...skippedCategories].join(", ")}.` : ""} Review the entries and click Save fee template.`,
    );
  };

  const updateEntry = (
    index: number,
    updater: (entry: EditableEntry) => EditableEntry,
  ) => {
    setEntries((current) =>
      current.map((entry, i) => (i === index ? updater(entry) : entry)),
    );
  };

  const addCategoryRule = () => {
    if (!newCategory) return;
    const duplicate = entries.some(
      (entry) =>
        entry.feeCategory === newCategory &&
        entry.term === newTerm &&
        (entry.studentEligibility === "all" ||
          newEligibility === "all" ||
          entry.studentEligibility === newEligibility),
    );
    if (duplicate) {
      setError(
        `An overlapping ${newTerm} rule already exists for ${newCategory} and this student group.`,
      );
      return;
    }
    const targetClassIds = activeClasses
      .filter((item) => getFeeCategory(item.name) === newCategory)
      .map((item) => item._id)
      .sort();
    setEntries((current) => [
      ...current,
      {
        feeCategory: newCategory,
        term: newTerm,
        studentEligibility: newEligibility,
        targetClassIds,
        items: [{ title: "Tuition Fee", amount: "", required: true }],
        allowInstallments: false,
      },
    ]);
    setError("");
  };

  const startBlankTemplate = () => {
    const blankName = "Official School Fee Schedule";
    const blankDiscounts = TERMS.map((term) => ({ term, amount: "0" }));
    setTemplateExists(true);
    setName(blankName);
    setSourceLabel("");
    setEntries([]);
    setDiscounts(blankDiscounts);
    setSavedSignature("");
    setError("");
    setNotice(
      "Add at least one class fee rule, then save this school's template.",
    );
  };

  const importOfficialSchedule = async () => {
    if (!inferredScheduleKey || saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await api.post(
        "/management/fee-templates/seed-official",
        { scheduleKey: inferredScheduleKey },
        headers,
      );
      const missing = response.data?.missingCategories || [];
      setNotice(
        `${response.data?.message || "Official fee schedule imported."}${missing.length ? ` Classes not present in this school were skipped: ${missing.join(", ")}.` : ""}`,
      );
      await load();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to import the official schedule.",
      );
    } finally {
      setSaving(false);
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;

    const ruleWithoutTargets = entries.find(
      (entry) => entry.targetClassIds.length === 0,
    );
    if (ruleWithoutTargets) {
      setError(
        `Select at least one exact class for ${ruleWithoutTargets.feeCategory} / ${ruleWithoutTargets.term} before saving.`,
      );
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        name: name.trim(),
        sourceLabel: sourceLabel.trim(),
        entries: entries.map((entry) => ({
          ...(entry._id ? { _id: entry._id } : {}),
          feeCategory: entry.feeCategory,
          term: entry.term,
          studentEligibility: entry.studentEligibility,
          targetClassIds: entry.targetClassIds,
          allowInstallments: entry.allowInstallments,
          items: entry.items.map((item) => ({
            title: item.title.trim(),
            amount: Math.round(Number(item.amount) * 100),
            required: isCoreSchoolFeeTitle(item.title) || item.required,
          })),
        })),
        holidayDiscounts: discounts.map((item) => ({
          term: item.term,
          amount: Math.round(Number(item.amount || 0) * 100),
        })),
      };
      const response = await api.put(
        "/management/fee-templates",
        payload,
        headers,
      );
      setTemplateExists(true);
      setNotice(response.data?.message || "Fee template saved.");
      await load();
      onSuccess();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message || "Unable to save fee template.",
      );
    } finally {
      setSaving(false);
    }
  };

  const generateForSession = async () => {
    if (!selectedSessionId || generating) return;
    if (hasUnsavedChanges) {
      setError(
        "Save the fee template before generating fee structures for a session.",
      );
      return;
    }
    setGenerating(true);
    setError("");
    setNotice("");
    try {
      const response = await api.post(
        "/management/fee-templates/generate",
        { academicSessionId: selectedSessionId },
        headers,
      );
      const data = response.data?.data || {};
      const details = [
        `${Number(data.created || 0)} created`,
        `${Number(data.updated || 0)} updated`,
        `${Number(data.skipped || 0)} unchanged or skipped`,
      ];
      if (data.unmatchedCategories?.length)
        details.push(`missing classes: ${data.unmatchedCategories.join(", ")}`);
      if (data.conflicts?.length)
        details.push(`conflicts: ${data.conflicts.join("; ")}`);
      setNotice(
        `${response.data?.message || "Fee generation complete."} ${details.join(" · ")}`,
      );
      onSuccess();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to generate fee structures.",
      );
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading school fee template…</div>;
  }

  if (!templateExists) {
    return (
      <section className={styles.wrapper}>
        <div className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>REUSABLE SCHOOL PRICING</span>
            <h2>Set up the official fee template</h2>
            <p>
              Import the school's published fee schedule once. It will be stored
              in the database and remain editable.
            </p>
          </div>
          <button type="button" className={styles.backButton} onClick={onClose}>
            <ArrowLeft size={16} /> Back to fee structures
          </button>
        </div>
        {error && <div className={styles.error}>{error}</div>}
        {notice && <div className={styles.notice}>{notice}</div>}
        <div className={styles.importCard}>
          <div className={styles.importIcon}>
            <Sparkles size={24} />
          </div>
          <div>
            <h3>
              {inferredScheduleKey
                ? `${inferredScheduleKey} official schedule`
                : "Official schedule import"}
            </h3>
            <p>
              {inferredScheduleKey
                ? "The published 2026/2027 rates will be mapped to active classes in this school. Prices will be saved in the database, not used as live hard-coded values."
                : "This school is not recognized as Daura or Zango. A matching official schedule must be selected before importing."}
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 12,
              }}
            >
              <button
                type="button"
                className={styles.primaryButton}
                disabled={!inferredScheduleKey || saving}
                onClick={() => void importOfficialSchedule()}
              >
                {saving ? (
                  <RefreshCw className={styles.spin} size={16} />
                ) : (
                  <Sparkles size={16} />
                )}
                Import official schedule
              </button>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={startBlankTemplate}
              >
                Create custom template
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.wrapper}>
      <div className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>DATABASE-BACKED PRICING</span>
          <h2>School fee template</h2>
          <p>
            These are reusable base prices. Editing them will not change fee
            structures or invoices already generated.
          </p>
          <p className={styles.warning}>
            Daura has confirmed that each class keeps its normal tuition rate
            across all three terms, including the separate Senior Science and
            Art rates. The confirmed First-Term additions are prepared as
            Optional by default. Cardigan remains size-based and is not priced
            as a fixed compulsory charge.
          </p>
        </div>
        <button type="button" className={styles.backButton} onClick={onClose}>
          <ArrowLeft size={16} /> Back to fee structures
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}
      {notice && <div className={styles.notice}>{notice}</div>}

      <form onSubmit={save} className={styles.form}>
        <div className={styles.formGrid}>
          <label>
            Template name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={160}
            />
          </label>
          <label>
            Source / reference
            <input
              value={sourceLabel}
              onChange={(event) => setSourceLabel(event.target.value)}
              placeholder="e.g. Approved 2026/2027 school fees"
              maxLength={160}
            />
          </label>
        </div>

        {inferredScheduleKey === "DAURA" && (
          <div className={styles.firstTermPanel}>
            <div>
              <h3>School-confirmed Daura First-Term charges</h3>
              <p>
                Prepare First-Term fee rules using the saved Second- or
                Third-Term base rates. This preserves your current tuition
                amounts and keeps the Senior Science/Art distinction. Matching
                First-Term rules are replaced in the editor; other terms remain
                unchanged. Nothing is saved until you click Save fee template.
              </p>
              <p className={styles.firstTermNote}>
                Books, Uniform, Sports Wear, Islamiya and Form Fee are Optional
                by default. Form Fee is limited to new Primary admissions.
                JSS and SS use editable Primary 3/4 defaults for Books, Uniform
                and Sports Wear pending separate school prices. Cardigan is a
                zero-valued size-based placeholder until its per-pupil price is known.
              </p>
            </div>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={addConfirmedDauraFirstTermCharges}
              disabled={saving || generating}
            >
              <Sparkles size={16} /> Prepare First-Term charges
            </button>
          </div>
        )}

        <div className={styles.discountPanel}>
          <div>
            <h3>Holiday discount per child</h3>
            <p>
              Stored as the default for each term. The actual discount remains
              disabled until a payment deadline is configured in Finance
              Policies.
            </p>
          </div>
          <div className={styles.discountGrid}>
            {discounts.map((item, index) => (
              <label key={item.term}>
                {item.term}
                <span className={styles.currencyInput}>
                  <span>₦</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.amount}
                    onChange={(event) =>
                      setDiscounts((current) =>
                        current.map((row, i) =>
                          i === index
                            ? { ...row, amount: event.target.value }
                            : row,
                        ),
                      )
                    }
                  />
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className={styles.ruleHeading}>
          <div>
            <h3>Fee rules</h3>
            <p>
              {entries.length} term-specific fee rule(s). Amounts are entered in
              Naira.
            </p>
            <p style={{ fontSize: 12, color: "#64748b" }}>
              Each rule automatically applies to every active class matching its
              fee category. Newly added matching classes are included when you
              save the template.
            </p>
          </div>
        </div>

        {entries.map((entry, index) => (
          <article
            className={styles.ruleCard}
            key={entry._id || `${entry.feeCategory}-${entry.term}-${index}`}
          >
            <div className={styles.ruleTop}>
              <div>
                <h4>{entry.feeCategory}</h4>
                <span>
                  {entry.term} ·{" "}
                  {entry.studentEligibility === "newly_admitted"
                    ? "New admissions only"
                    : entry.studentEligibility === "continuing_students"
                      ? "Continuing students only"
                      : "All active students"}
                </span>
              </div>
              <button
                type="button"
                className={styles.removeButton}
                onClick={() =>
                  setEntries((current) => current.filter((_, i) => i !== index))
                }
                title="Remove fee rule"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className={styles.targetList}>
              <strong>
                Automatically assigned active classes (
                {entry.targetClassIds.length}):
              </strong>{" "}
              {entry.targetClassIds
                .map(
                  (id) => activeClasses.find((item) => item._id === id)?.name,
                )
                .filter(Boolean)
                .join(", ") ||
                "No active classes currently match this fee category."}
            </div>
            {entry.items.map((item, itemIndex) => (
              <div className={styles.itemRow} key={`${index}-${itemIndex}`}>
                <label>
                  Fee item
                  <input
                    value={item.title}
                    readOnly={isCoreSchoolFeeTitle(item.title)}
                    onChange={(event) =>
                      updateEntry(index, (row) => ({
                        ...row,
                        items: row.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, title: event.target.value }
                            : current,
                        ),
                      }))
                    }
                    required
                    maxLength={120}
                  />
                </label>
                <label>
                  Amount
                  <span className={styles.currencyInput}>
                    <span>₦</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.amount}
                      onChange={(event) =>
                        updateEntry(index, (row) => ({
                          ...row,
                          items: row.items.map((current, i) =>
                            i === itemIndex
                              ? { ...current, amount: event.target.value }
                              : current,
                          ),
                        }))
                      }
                      required
                    />
                  </span>
                </label>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    whiteSpace: "nowrap",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isCoreSchoolFeeTitle(item.title) || item.required}
                    disabled={isCoreSchoolFeeTitle(item.title) || entry.items.length === 1}
                    onChange={(event) =>
                      updateEntry(index, (row) => ({
                        ...row,
                        items: row.items.map((current, i) =>
                          i === itemIndex
                            ? { ...current, required: event.target.checked }
                            : current,
                        ),
                      }))
                    }
                  />
                  {item.required ? "Required" : "Optional"}
                </label>
                <button
                  type="button"
                  className={styles.removeItemButton}
                  disabled={isCoreSchoolFeeTitle(item.title) || entry.items.length === 1}
                  onClick={() =>
                    updateEntry(index, (row) => ({
                      ...row,
                      items: row.items.filter((_, i) => i !== itemIndex),
                    }))
                  }
                  
                  title="Remove fee item"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
            <div className={styles.ruleBottom}>
              <button
                type="button"
                className={styles.textButton}
                onClick={() =>
                  updateEntry(index, (row) => ({
                    ...row,
                    items: [
                      ...row.items,
                      { title: "Additional Fee", amount: "", required: false },
                    ],
                  }))
                }
              >
                <Plus size={15} /> Add fee item
              </button>
              <label className={styles.ruleEligibility}>
                Eligibility
                <select
                  value={entry.studentEligibility}
                  onChange={(event) =>
                    updateEntry(index, (row) => ({
                      ...row,
                      studentEligibility: event.target.value as
                        | "all"
                        | "newly_admitted"
                        | "continuing_students",
                    }))
                  }
                >
                  <option value="all">All active students</option>
                  <option value="newly_admitted">New admissions only</option>
                  <option value="continuing_students">
                    Continuing students only
                  </option>
                </select>
              </label>
              <label className={styles.installments}>
                <input
                  type="checkbox"
                  checked={entry.allowInstallments}
                  onChange={(event) =>
                    updateEntry(index, (row) => ({
                      ...row,
                      allowInstallments: event.target.checked,
                    }))
                  }
                />{" "}
                Allow installments
              </label>
            </div>
          </article>
        ))}

        <div className={styles.addRulePanel}>
          <div>
            <h4>Add a fee rule</h4>
            <p>Add another term price for an active class category.</p>
          </div>
          <select
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
          >
            <option value="">Select category</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <select
            value={newTerm}
            onChange={(event) => setNewTerm(event.target.value)}
          >
            {TERMS.map((term) => (
              <option key={term} value={term}>
                {term}
              </option>
            ))}
          </select>
          <select
            value={newEligibility}
            onChange={(event) =>
              setNewEligibility(
                event.target.value as
                  | "all"
                  | "newly_admitted"
                  | "continuing_students",
              )
            }
          >
            <option value="all">All active students</option>
            <option value="newly_admitted">New admissions only</option>
            <option value="continuing_students">
              Continuing students only
            </option>
          </select>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={addCategoryRule}
            disabled={!newCategory}
          >
            <Plus size={15} /> Add rule
          </button>
        </div>

        <div className={styles.footerActions}>
          <button
            type="submit"
            className={styles.primaryButton}
            disabled={saving || !entries.length}
          >
            {saving ? (
              <RefreshCw className={styles.spin} size={16} />
            ) : (
              <Save size={16} />
            )}
            Save fee template
          </button>
        </div>
      </form>

      <div className={styles.generatePanel}>
        <div>
          <h3>Generate fee structures for an existing session</h3>
          <p>
            New sessions receive terms and fee structures automatically. Use
            this for older sessions. Save template changes before generating.
            Template-managed structures are reconciled to the saved template;
            independently managed structures are preserved, and issued invoices
            remain unchanged. Missing term prices are skipped rather than guessed.
          </p>
          {hasUnsavedChanges && (
            <p className={styles.warning}>
              You have unsaved template changes. Save them before generating.
            </p>
          )}
        </div>
        <div className={styles.generateControls}>
          <select
            value={selectedSessionId}
            onChange={(event) => setSelectedSessionId(event.target.value)}
          >
            <option value="">Select academic session</option>
            {sessions.map((session) => (
              <option key={session._id} value={session._id}>
                {session.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => void generateForSession()}
            disabled={!selectedSessionId || generating || hasUnsavedChanges}
          >
            {generating ? (
              <RefreshCw className={styles.spin} size={16} />
            ) : (
              <Sparkles size={16} />
            )}
            Generate fee structures
          </button>
        </div>
      </div>
    </section>
  );
}
