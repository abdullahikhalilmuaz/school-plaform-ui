
"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Layers3,
  Loader2,
  Lock,
  Play,
  Plus,
  RefreshCw,
  School,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import api, { SCHOOL_STORAGE_KEY } from "@/lib/api";

type AcademicRecord = {
  _id: string;
  name?: string;
  title?: string;
  code?: string;
  level?: string;
  arm?: string;
  term?: string;
  termName?: string;
  academicSessionId?: string | { _id: string };
  isCurrent?: boolean;
  isActive?: boolean;
};

type Exam = {
  _id: string;
  title: string;
  instructions?: string;
  status: string;
  durationMinutes: number;
  questionCount: number;
  totalMarks: number;
  objectiveWeight?: number;
  theoryWeight?: number;
  subjectId?: string | { _id: string; name?: string; code?: string };
  classIds?: Array<
    string | { _id: string; name?: string; level?: string; arm?: string }
  >;
  requireFee?: boolean;
  feeAmount?: number;
  startWindowAt?: string;
  startWindowEnd?: string;
};

type ExamForm = {
  title: string;
  instructions: string;
  classIds: string[];
  subjectId: string;
  academicSessionId: string;
  academicTermId: string;
  durationMinutes: number;
  questionCount: number;
  totalMarks: number;
  objectiveWeight: number;
  theoryWeight: number;
  startWindowAt: string;
  startWindowEnd: string;
  markingStartAt: string;
  markingEndAt: string;
  requireFee: boolean;
  feeAmount: number;
};

type CurrentUser = {
  _id: string;
  name?: string;
  email?: string;
  role: string;
  schoolIds?: string[];
};

type SchoolRecord = {
  _id?: string;
  id?: string;
  name?: string;
  schoolName?: string;
  code?: string;
};

const initialForm: ExamForm = {
  title: "",
  instructions: "",
  classIds: [],
  subjectId: "",
  academicSessionId: "",
  academicTermId: "",
  durationMinutes: 60,
  questionCount: 40,
  totalMarks: 100,
  objectiveWeight: 50,
  theoryWeight: 50,
  startWindowAt: "",
  startWindowEnd: "",
  markingStartAt: "",
  markingEndAt: "",
  requireFee: false,
  feeAmount: 0,
};

function getArray<T>(response: any): T[] {
  const candidates = [
    response?.data?.data,
    response?.data?.data?.data,
    response?.data?.classes,
    response?.data?.subjects,
    response?.data?.sessions,
    response?.data?.terms,
  ];

  return candidates.find(Array.isArray) || [];
}

function getRecordName(record: AcademicRecord): string {
  return (
    record.name ||
    record.title ||
    record.termName ||
    record.term ||
    "Unnamed record"
  );
}

function getClassName(record: AcademicRecord): string {
  const mainName = getRecordName(record);
  const details = [record.level, record.arm].filter(Boolean);

  if (
    details.length &&
    !mainName.toLowerCase().includes(details.join(" ").toLowerCase())
  ) {
    return `${mainName} (${details.join(" ")})`;
  }

  return mainName;
}

function getSubjectName(record: AcademicRecord): string {
  return record.code
    ? `${getRecordName(record)} (${record.code})`
    : getRecordName(record);
}

function getExamSubject(exam: Exam): string {
  if (!exam.subjectId) return "Subject not available";
  return typeof exam.subjectId === "string"
    ? "Subject"
    : exam.subjectId.name || "Subject";
}

function getExamClasses(exam: Exam): string {
  if (!exam.classIds?.length) return "No classes listed";

  return exam.classIds
    .map((item) => (typeof item === "string" ? "Class" : item.name || "Class"))
    .join(", ");
}

function formatDate(value?: string): string {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleString();
}

function getStatusClass(status: string): string {
  switch (status.toLowerCase()) {
    case "active":
      return "status-active";
    case "closed":
      return "status-closed";
    case "published":
      return "status-published";
    case "draft":
    default:
      return "status-draft";
  }
}

function getSchoolId(school: SchoolRecord): string {
  return String(school._id || school.id || "");
}

function getSchoolDisplayName(school: SchoolRecord): string {
  return school.name || school.schoolName || school.code || "Unnamed school";
}

export default function ExaminationsPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [schools, setSchools] = useState<SchoolRecord[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [loadingSchools, setLoadingSchools] = useState(true);
  const [schoolMenuOpen, setSchoolMenuOpen] = useState(false);

  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<AcademicRecord[]>([]);
  const [subjects, setSubjects] = useState<AcademicRecord[]>([]);
  const [sessions, setSessions] = useState<AcademicRecord[]>([]);
  const [terms, setTerms] = useState<AcademicRecord[]>([]);

  const [form, setForm] = useState<ExamForm>(initialForm);
  const [classSearch, setClassSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [creating, setCreating] = useState(false);
  const [processingExamId, setProcessingExamId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [editingWeights, setEditingWeights] = useState<{
    examId: string;
    objectiveWeight: number;
    theoryWeight: number;
  } | null>(null);
  const [savingWeightsExamId, setSavingWeightsExamId] = useState<string | null>(null);

  const requestSeqRef = useRef(0);
  const schoolDropdownRef = useRef<HTMLDivElement | null>(null);

  const selectedSchool = useMemo(
    () =>
      schools.find((school) => getSchoolId(school) === selectedSchoolId) ||
      null,
    [schools, selectedSchoolId],
  );

  const selectedSchoolName = selectedSchool
    ? getSchoolDisplayName(selectedSchool)
    : loadingSchools
      ? "Loading schools..."
      : "No school selected";

  const selectedClasses = useMemo(
    () => classes.filter((item) => form.classIds.includes(item._id)),
    [classes, form.classIds],
  );

  const filteredClasses = useMemo(() => {
    const query = classSearch.trim().toLowerCase();
    if (!query) return classes;

    return classes.filter((item) =>
      getClassName(item).toLowerCase().includes(query),
    );
  }, [classes, classSearch]);

  const loadSchoolContext = useCallback(async () => {
    setLoadingSchools(true);
    setError("");

    try {
      const meResponse = await api.get("/auth/me");
      const currentUser: CurrentUser =
        meResponse.data?.data?.user ??
        meResponse.data?.user ??
        meResponse.data?.data;

      setUser(currentUser);

      let authorisedSchools: SchoolRecord[] = [];

      if (currentUser?.role === "parent") {
        const parentSchoolId = currentUser?.schoolIds?.[0];
        if (parentSchoolId) {
          authorisedSchools = [{ _id: parentSchoolId, name: "Parent Portal" }];
        }
      } else {
        const schoolsResponse = await api.get("/schools/my-schools");
        const rawSchools =
          schoolsResponse.data?.data ?? schoolsResponse.data?.schools ?? [];

        if (Array.isArray(rawSchools)) {
          authorisedSchools = rawSchools.filter((school: SchoolRecord) =>
            Boolean(getSchoolId(school)),
          );
        }
      }

      const seen = new Set<string>();
      authorisedSchools = authorisedSchools.filter((school) => {
        const id = getSchoolId(school);
        if (!id || seen.has(id)) return false;
        seen.add(id);
        return true;
      });

      setSchools(authorisedSchools);

      if (!authorisedSchools.length) {
        setSelectedSchoolId("");
        setError("No authorised schools were found for your account.");
        return;
      }

      const storedSchoolId =
        typeof window !== "undefined"
          ? window.localStorage.getItem(SCHOOL_STORAGE_KEY)
          : null;

      const matchedStored = storedSchoolId
        ? authorisedSchools.find(
            (school) => getSchoolId(school) === storedSchoolId,
          )
        : undefined;

      const initialSchool = matchedStored || authorisedSchools[0];
      const initialSchoolId = getSchoolId(initialSchool);

      if (typeof window !== "undefined" && initialSchoolId) {
        window.localStorage.setItem(SCHOOL_STORAGE_KEY, initialSchoolId);
      }

      setSelectedSchoolId(initialSchoolId);
    } catch (err: any) {
      setSchools([]);
      setSelectedSchoolId("");
      setError(
        err.response?.data?.message ||
          "Unable to load your authorised schools. Refresh and try again.",
      );
    } finally {
      setLoadingSchools(false);
    }
  }, []);

  const loadExams = useCallback(async (seq: number, showLoading = false) => {
    if (showLoading) setLoading(true);

    try {
      const response = await api.get("/examinations");
      if (seq !== requestSeqRef.current) return;
      setExams(getArray<Exam>(response));
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || "Unable to load examinations.");
    } finally {
      if (showLoading && seq === requestSeqRef.current) setLoading(false);
    }
  }, []);

  const loadOptions = useCallback(async (seq: number) => {
    setLoadingOptions(true);

    try {
      const [classResponse, subjectResponse, sessionResponse] =
        await Promise.all([
          api.get("/management/classes"),
          api.get("/academic/subjects"),
          api.get("/academic/sessions"),
        ]);

      if (seq !== requestSeqRef.current) return;

      setClasses(getArray<AcademicRecord>(classResponse));
      setSubjects(getArray<AcademicRecord>(subjectResponse));
      setSessions(getArray<AcademicRecord>(sessionResponse));
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(
        err.response?.data?.message ||
          "Unable to load classes, subjects or academic sessions. Refresh and try again.",
      );
    } finally {
      if (seq === requestSeqRef.current) setLoadingOptions(false);
    }
  }, []);

  const reloadTerms = useCallback(
    async (sessionId: string, seq: number, clearSelection: boolean) => {
      if (!sessionId) {
        setTerms([]);
        if (clearSelection) {
          setForm((current) =>
            current.academicTermId
              ? { ...current, academicTermId: "" }
              : current,
          );
        }
        return;
      }

      setLoadingTerms(true);

      try {
        const response = await api.get(
          `/academic/terms?academicSessionId=${encodeURIComponent(sessionId)}`,
        );

        if (seq !== requestSeqRef.current) return;

        setTerms(getArray<AcademicRecord>(response));
        if (clearSelection) {
          setForm((current) =>
            current.academicTermId
              ? { ...current, academicTermId: "" }
              : current,
          );
        }
      } catch (err: any) {
        if (seq !== requestSeqRef.current) return;
        setTerms([]);
        setError(
          err.response?.data?.message ||
            "Unable to load terms for the selected academic session.",
        );
      } finally {
        if (seq === requestSeqRef.current) setLoadingTerms(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadSchoolContext();
  }, [loadSchoolContext]);

  useEffect(() => {
    if (!selectedSchoolId) return;

    const seq = ++requestSeqRef.current;

    setExams([]);
    setClasses([]);
    setSubjects([]);
    setSessions([]);
    setTerms([]);
    setForm(initialForm);
    setClassSearch("");
    setError("");
    setMessage("");
    setProcessingExamId(null);
    setCreating(false);

    void loadExams(seq, true);
    void loadOptions(seq);
  }, [selectedSchoolId, loadExams, loadOptions]);

  useEffect(() => {
    if (!selectedSchoolId) {
      setTerms([]);
      return;
    }

    const seq = requestSeqRef.current;
    const sessionId = form.academicSessionId;

    if (!sessionId) {
      setTerms([]);
      setForm((current) =>
        current.academicTermId ? { ...current, academicTermId: "" } : current,
      );
      return;
    }

    void reloadTerms(sessionId, seq, true);
  }, [form.academicSessionId, selectedSchoolId, reloadTerms]);

  useEffect(() => {
    if (!schoolMenuOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        schoolDropdownRef.current &&
        !schoolDropdownRef.current.contains(event.target as Node)
      ) {
        setSchoolMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSchoolMenuOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [schoolMenuOpen]);

  const switchSchool = useCallback(
    (nextSchoolId: string) => {
      if (!nextSchoolId || nextSchoolId === selectedSchoolId) {
        setSchoolMenuOpen(false);
        return;
      }

      requestSeqRef.current += 1;

      if (typeof window !== "undefined") {
        window.localStorage.setItem(SCHOOL_STORAGE_KEY, nextSchoolId);
      }

      setSelectedSchoolId(nextSchoolId);
      setSchoolMenuOpen(false);
      setProcessingExamId(null);
      setEditingWeights(null);
      setSavingWeightsExamId(null);
      setCreating(false);
      setExams([]);
      setClasses([]);
      setSubjects([]);
      setSessions([]);
      setTerms([]);
      setForm(initialForm);
      setClassSearch("");
      setError("");
      setMessage("");
      setLoading(true);
      setLoadingOptions(true);
      setLoadingTerms(false);
    },
    [selectedSchoolId],
  );

  const refreshAll = useCallback(() => {
    if (!selectedSchoolId) {
      void loadSchoolContext();
      return;
    }

    const seq = ++requestSeqRef.current;
    setError("");
    void loadExams(seq, true);
    void loadOptions(seq);

    if (form.academicSessionId) {
      void reloadTerms(form.academicSessionId, seq, false);
    } else {
      setTerms([]);
    }
  }, [
    selectedSchoolId,
    loadSchoolContext,
    loadExams,
    loadOptions,
    reloadTerms,
    form.academicSessionId,
  ]);

  const updateForm = <K extends keyof ExamForm>(key: K, value: ExamForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const toggleClass = (classId: string) => {
    setForm((current) => ({
      ...current,
      classIds: current.classIds.includes(classId)
        ? current.classIds.filter((id) => id !== classId)
        : [...current.classIds, classId],
    }));
  };

  const selectVisibleClasses = () => {
    const visibleIds = filteredClasses.map((item) => item._id);
    setForm((current) => ({
      ...current,
      classIds: Array.from(new Set([...current.classIds, ...visibleIds])),
    }));
  };

  const clearSelectedClasses = () => {
    setForm((current) => ({ ...current, classIds: [] }));
  };

  const updateFormWeight = (
    field: "objectiveWeight" | "theoryWeight",
    rawValue: string,
  ) => {
    const parsed = Number(rawValue);
    const value = Number.isFinite(parsed)
      ? Math.max(0, Math.min(100, parsed))
      : 0;
    setForm((current) =>
      field === "objectiveWeight"
        ? { ...current, objectiveWeight: value, theoryWeight: 100 - value }
        : { ...current, theoryWeight: value, objectiveWeight: 100 - value },
    );
  };

  const beginWeightEdit = (exam: Exam) => {
    setError("");
    setMessage("");
    setEditingWeights({
      examId: exam._id,
      objectiveWeight: Number(exam.objectiveWeight ?? 50),
      theoryWeight: Number(exam.theoryWeight ?? 50),
    });
  };

  const updateEditingWeight = (
    field: "objectiveWeight" | "theoryWeight",
    rawValue: string,
  ) => {
    const parsed = Number(rawValue);
    const value = Number.isFinite(parsed)
      ? Math.max(0, Math.min(100, parsed))
      : 0;
    setEditingWeights((current) => {
      if (!current) return current;
      return field === "objectiveWeight"
        ? { ...current, objectiveWeight: value, theoryWeight: 100 - value }
        : { ...current, theoryWeight: value, objectiveWeight: 100 - value };
    });
  };

  const saveExamWeights = async (examId: string) => {
    if (!editingWeights || editingWeights.examId !== examId) return;

    const { objectiveWeight, theoryWeight } = editingWeights;
    if (
      objectiveWeight < 0 ||
      theoryWeight < 0 ||
      objectiveWeight > 100 ||
      theoryWeight > 100 ||
      Math.abs(objectiveWeight + theoryWeight - 100) > 0.01
    ) {
      setError("CBT and written assessment weights must add up to exactly 100%.");
      return;
    }

    const seq = requestSeqRef.current;
    setSavingWeightsExamId(examId);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(`/examinations/${examId}/weights`, {
        objectiveWeight,
        theoryWeight,
      });
      if (seq !== requestSeqRef.current) return;

      const saved = response.data?.data || {};
      setExams((current) =>
        current.map((exam) =>
          exam._id === examId
            ? {
                ...exam,
                objectiveWeight: Number(saved.objectiveWeight ?? objectiveWeight),
                theoryWeight: Number(saved.theoryWeight ?? theoryWeight),
              }
            : exam,
        ),
      );
      setEditingWeights(null);
      setMessage(
        response.data?.message ||
          "Question weights updated. Existing questions were preserved.",
      );
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(
        err.response?.data?.message ||
          "Could not update the examination question weights.",
      );
    } finally {
      if (seq === requestSeqRef.current) setSavingWeightsExamId(null);
    }
  };

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!selectedSchoolId) {
      setError("Select an authorised school before creating an examination.");
      return;
    }

    if (!form.classIds.length) {
      setError("Select at least one eligible class for this examination.");
      return;
    }

    if (!form.subjectId || !form.academicSessionId || !form.academicTermId) {
      setError("Select a subject, academic session and academic term.");
      return;
    }

    const start = new Date(form.startWindowAt);
    const end = new Date(form.startWindowEnd);

    if (
      !form.startWindowAt ||
      !form.startWindowEnd ||
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end <= start
    ) {
      setError(
        "Enter a valid examination start window. The final start time must be later than the opening time.",
      );
      return;
    }

    if (form.markingStartAt && form.markingEndAt) {
      const markingStart = new Date(form.markingStartAt);
      const markingEnd = new Date(form.markingEndAt);

      if (
        Number.isNaN(markingStart.getTime()) ||
        Number.isNaN(markingEnd.getTime()) ||
        markingEnd <= markingStart
      ) {
        setError(
          "The written assessment deadline must be later than its opening date.",
        );
        return;
      }
    }

    if (
      !Number.isFinite(form.objectiveWeight) ||
      !Number.isFinite(form.theoryWeight) ||
      form.objectiveWeight < 0 ||
      form.theoryWeight < 0 ||
      form.objectiveWeight > 100 ||
      form.theoryWeight > 100 ||
      Math.abs(form.objectiveWeight + form.theoryWeight - 100) > 0.01
    ) {
      setError("CBT and written assessment weights must add up to exactly 100%.");
      return;
    }

    if (form.requireFee && form.feeAmount <= 0) {
      setError("Enter a valid examination fee greater than zero.");
      return;
    }

    const seq = requestSeqRef.current;
    setCreating(true);

    try {
      await api.post("/examinations", {
        ...form,
        startWindowAt: start.toISOString(),
        startWindowEnd: end.toISOString(),
        markingStartAt: form.markingStartAt
          ? new Date(form.markingStartAt).toISOString()
          : undefined,
        markingEndAt: form.markingEndAt
          ? new Date(form.markingEndAt).toISOString()
          : undefined,
      });

      if (seq !== requestSeqRef.current) return;

      setMessage(
        "Examination created successfully. Open Details to add and manage its question bank.",
      );
      setForm(initialForm);
      setClassSearch("");
      setTerms([]);
      await loadExams(seq, false);
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(
        err.response?.data?.message || "Could not create the examination.",
      );
    } finally {
      if (seq === requestSeqRef.current) setCreating(false);
    }
  };

  const action = async (id: string, actionName: "activate" | "close") => {
    setError("");
    setMessage("");

    const confirmation =
      actionName === "activate"
        ? "Activate this examination? Students will only be able to start when the examination start window is open."
        : "Close this examination? Students will no longer be able to start new attempts.";

    if (!window.confirm(confirmation)) return;

    const seq = requestSeqRef.current;
    setProcessingExamId(id);

    try {
      const response = await api.post(`/examinations/${id}/${actionName}`);

      if (seq !== requestSeqRef.current) return;

      setMessage(
        response.data.message ||
          (actionName === "activate"
            ? "Examination activated."
            : "Examination closed."),
      );

      await loadExams(seq, false);
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(err.response?.data?.message || "The requested action failed.");
    } finally {
      if (seq === requestSeqRef.current) setProcessingExamId(null);
    }
  };

  const issueCodes = async (exam: Exam) => {
    setError("");
    setMessage("");

    if (exam.requireFee) {
      setError(
        "Codes cannot be issued for this fee-required examination yet. Individual student payment verification must be connected first. No bulk fee confirmation has been sent.",
      );
      return;
    }

    if (
      !window.confirm(
        "Generate examination access codes for all active students in the selected classes? The codes will be downloaded once. Keep the file secure.",
      )
    ) {
      return;
    }

    const seq = requestSeqRef.current;
    setProcessingExamId(exam._id);

    try {
      const response = await api.post(`/examinations/${exam._id}/codes`);
      if (seq !== requestSeqRef.current) return;

      const rows = response.data.data || [];

      if (!rows.length) {
        setMessage(
          "No new codes were generated. Codes may already exist for these students. Open View Student Codes to inspect existing codes.",
        );
        return;
      }

      const csv = [
        "Student,Admission Number,Examination Code",
        ...rows.map(
          (row: any) =>
            `"${String(row.studentName || "").replace(/"/g, '""')}","${String(row.admissionNumber || "").replace(/"/g, '""')}","${String(row.code || "").replace(/"/g, '""')}"`,
        ),
      ].join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");

      anchor.href = url;
      anchor.download = `examination-codes-${exam.title
        .replace(/[^a-z0-9]+/gi, "-")
        .toLowerCase()}.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setMessage(
        `${rows.length} examination access codes generated and downloaded. Store the file securely.`,
      );
    } catch (err: any) {
      if (seq !== requestSeqRef.current) return;
      setError(
        err.response?.data?.message || "Examination code generation failed.",
      );
    } finally {
      if (seq === requestSeqRef.current) setProcessingExamId(null);
    }
  };

  return (
    <main className="exam-page">
      <div className="page-orb page-orb-one" />
      <div className="page-orb page-orb-two" />
      <div className="page-orb page-orb-three" />

      <div className="page-content">
        <header className="page-header">
          <div className="page-heading">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> ACADEMIC MODULE
            </div>
            <h1>Examinations</h1>
            <p>
              Create examinations, manage question banks and control student
              access.
            </p>
          </div>

          <div className="header-controls">
            <div className="school-selector" ref={schoolDropdownRef}>
              <button
                type="button"
                className="school-selector-trigger"
                onClick={() => setSchoolMenuOpen((open) => !open)}
                disabled={loadingSchools || schools.length === 0}
                aria-haspopup="listbox"
                aria-expanded={schoolMenuOpen}
                title={selectedSchoolName}
              >
                <span className="school-selector-icon">
                  {loadingSchools ? (
                    <Loader2 size={18} className="spin" />
                  ) : (
                    <School size={18} />
                  )}
                </span>
                <span className="school-selector-copy">
                  <small>ACTIVE SCHOOL</small>
                  <strong>
                    {loadingSchools ? "Loading schools..." : selectedSchoolName}
                  </strong>
                </span>
                <ChevronDown
                  size={16}
                  className={`school-selector-chevron ${
                    schoolMenuOpen ? "open" : ""
                  }`}
                />
              </button>

              {schoolMenuOpen && schools.length > 0 && (
                <div
                  className="school-dropdown"
                  role="listbox"
                  aria-label="Select school"
                >
                  <div className="school-dropdown-header">
                    <span>Switch school</span>
                    <small>
                      {schools.length}{" "}
                      {schools.length === 1 ? "authorised" : "authorised"}
                    </small>
                  </div>

                  <div className="school-dropdown-list">
                    {schools.map((school) => {
                      const id = getSchoolId(school);
                      const active = id === selectedSchoolId;

                      return (
                        <button
                          key={id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          className={`school-dropdown-item ${
                            active ? "active" : ""
                          }`}
                          onClick={() => switchSchool(id)}
                        >
                          <span className="school-option-icon">
                            <School size={15} />
                          </span>
                          <span className="school-option-name">
                            {getSchoolDisplayName(school)}
                          </span>
                          {active && (
                            <span className="school-option-check">
                              <Check size={14} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="button button-glass refresh-button"
              onClick={refreshAll}
              disabled={loadingSchools || loading || loadingOptions}
            >
              {loadingSchools || loading || loadingOptions ? (
                <Loader2 size={16} className="spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="notice notice-error" role="alert">
            <AlertCircle size={19} />
            <span>{error}</span>
            <button
              type="button"
              className="notice-dismiss"
              onClick={() => setError("")}
              aria-label="Dismiss error"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {message && (
          <div className="notice notice-success" role="status">
            <CheckCircle2 size={19} />
            <span>{message}</span>
            <button
              type="button"
              className="notice-dismiss"
              onClick={() => setMessage("")}
              aria-label="Dismiss message"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className="glass-panel create-panel">
          <div className="panel-heading">
            <div className="panel-icon">
              <Plus size={21} />
            </div>
            <div>
              <h2>Create examination</h2>
              <p>
                Set up the examination details, eligible classes and schedule.
              </p>
            </div>
            <span className="panel-tag">NEW EXAM</span>
          </div>

          {loadingOptions ? (
            <div className="loading-block">
              <Loader2 size={22} className="spin" />
              <span>Loading your school&apos;s academic records...</span>
            </div>
          ) : (
            <form onSubmit={create} className="exam-form">
              <section className="form-section">
                <div className="section-heading">
                  <span className="section-number">01</span>
                  <div>
                    <h3>Examination details</h3>
                    <p>
                      Give the examination a clear name and academic context.
                    </p>
                  </div>
                </div>

                <div className="field-grid details-grid">
                  <div className="field field-full">
                    <label htmlFor="exam-title">
                      Examination title <span>*</span>
                    </label>
                    <input
                      id="exam-title"
                      className="field-control"
                      required
                      placeholder="e.g. First Term Mathematics Examination"
                      value={form.title}
                      onChange={(event) =>
                        updateForm("title", event.target.value)
                      }
                    />
                    <small>
                      Use a name students and teachers will easily recognise.
                    </small>
                  </div>

                  <div className="field">
                    <label htmlFor="exam-session">
                      Academic session <span>*</span>
                    </label>
                    <select
                      id="exam-session"
                      className="field-control"
                      required
                      value={form.academicSessionId}
                      onChange={(event) => {
                        const nextSessionId = event.target.value;
                        setForm((current) => ({
                          ...current,
                          academicSessionId: nextSessionId,
                          academicTermId: "",
                        }));
                      }}
                    >
                      <option value="">Select academic session</option>
                      {sessions.map((session) => (
                        <option key={session._id} value={session._id}>
                          {getRecordName(session)}
                          {session.isCurrent ? " (Current session)" : ""}
                        </option>
                      ))}
                    </select>
                    <small>
                      Choose the academic year for this examination.
                    </small>
                  </div>

                  <div className="field">
                    <label htmlFor="exam-term">
                      Academic term <span>*</span>
                    </label>
                    <select
                      id="exam-term"
                      className="field-control"
                      required
                      value={form.academicTermId}
                      disabled={!form.academicSessionId || loadingTerms}
                      onChange={(event) =>
                        updateForm("academicTermId", event.target.value)
                      }
                    >
                      <option value="">
                        {loadingTerms
                          ? "Loading terms..."
                          : !form.academicSessionId
                            ? "Select a session first"
                            : "Select academic term"}
                      </option>
                      {terms.map((term) => (
                        <option key={term._id} value={term._id}>
                          {getRecordName(term)}
                        </option>
                      ))}
                    </select>
                    <small>Terms are loaded from the selected session.</small>
                  </div>

                  <div className="field">
                    <label htmlFor="exam-subject">
                      Examination subject <span>*</span>
                    </label>
                    <select
                      id="exam-subject"
                      className="field-control"
                      required
                      value={form.subjectId}
                      onChange={(event) =>
                        updateForm("subjectId", event.target.value)
                      }
                    >
                      <option value="">Select subject</option>
                      {subjects.map((subject) => (
                        <option key={subject._id} value={subject._id}>
                          {getSubjectName(subject)}
                        </option>
                      ))}
                    </select>
                    <small>
                      Choose the subject students will be examined in.
                    </small>
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="section-heading">
                  <span className="section-number">02</span>
                  <div>
                    <h3>Eligible classes</h3>
                    <p>
                      Select one or more classes that are allowed to take this
                      examination.
                    </p>
                  </div>
                  <div className="selection-count">
                    <Users size={14} />
                    {form.classIds.length} selected
                  </div>
                </div>

                <div className="class-picker">
                  <div className="class-picker-toolbar">
                    <div className="class-search-wrap">
                      <Search size={17} />
                      <input
                        type="search"
                        value={classSearch}
                        onChange={(event) => setClassSearch(event.target.value)}
                        placeholder="Search classes..."
                        aria-label="Search eligible classes"
                      />
                      {classSearch && (
                        <button
                          type="button"
                          onClick={() => setClassSearch("")}
                          aria-label="Clear class search"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>

                    <div className="class-picker-actions">
                      <button
                        type="button"
                        className="text-action"
                        onClick={selectVisibleClasses}
                        disabled={!filteredClasses.length}
                      >
                        Select visible
                      </button>
                      <span className="action-separator" />
                      <button
                        type="button"
                        className="text-action text-action-muted"
                        onClick={clearSelectedClasses}
                        disabled={!form.classIds.length}
                      >
                        Clear all
                      </button>
                    </div>
                  </div>

                  {selectedClasses.length > 0 && (
                    <div
                      className="selected-class-list"
                      aria-label="Selected classes"
                    >
                      {selectedClasses.map((item) => (
                        <span className="selected-class-chip" key={item._id}>
                          {getClassName(item)}
                          <button
                            type="button"
                            onClick={() => toggleClass(item._id)}
                            aria-label={`Remove ${getClassName(item)}`}
                          >
                            <X size={13} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {classes.length === 0 ? (
                    <div className="class-empty">
                      <Layers3 size={22} />
                      <strong>No classes available</strong>
                      <span>
                        Check Academic Management and make sure your school has
                        active classes.
                      </span>
                    </div>
                  ) : filteredClasses.length === 0 ? (
                    <div className="class-empty compact-empty">
                      <Search size={20} />
                      <span>No classes match &quot;{classSearch}&quot;.</span>
                    </div>
                  ) : (
                    <div className="class-option-grid">
                      {filteredClasses.map((item) => {
                        const checked = form.classIds.includes(item._id);
                        return (
                          <label
                            key={item._id}
                            className={`class-option${
                              checked ? " class-option-selected" : ""
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleClass(item._id)}
                            />
                            <span className="custom-check">
                              <Check size={13} />
                            </span>
                            <span className="class-option-copy">
                              <strong>{getClassName(item)}</strong>
                              <small>
                                {item.level || "Class"}
                                {item.arm ? ` · ${item.arm}` : ""}
                              </small>
                            </span>
                            {checked && (
                              <span className="class-option-tick" aria-hidden>
                                <Check size={12} />
                              </span>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}

                  {form.classIds.length > 0 && (
                    <div className="class-picker-sticky-bar">
                      <div className="sticky-count">
                        <Users size={14} />
                        <span>
                          <strong>{form.classIds.length}</strong>{" "}
                          {form.classIds.length === 1
                            ? "class selected"
                            : "classes selected"}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="sticky-clear"
                        onClick={clearSelectedClasses}
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  <div className="picker-footnote">
                    <ShieldCheck size={14} />
                    Students in the selected classes will be eligible for access
                    codes.
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="section-heading">
                  <span className="section-number">03</span>
                  <div>
                    <h3>Examination configuration</h3>
                    <p>
                      Set the question quantity, duration and maximum score.
                    </p>
                  </div>
                </div>

                <div className="field-grid three-columns">
                  <div className="field">
                    <label htmlFor="exam-duration">
                      Duration (minutes) <span>*</span>
                    </label>
                    <div className="input-with-icon">
                      <Clock size={16} />
                      <input
                        id="exam-duration"
                        className="field-control"
                        type="number"
                        min="1"
                        max="300"
                        required
                        value={form.durationMinutes}
                        onChange={(event) =>
                          updateForm(
                            "durationMinutes",
                            Number(event.target.value),
                          )
                        }
                      />
                    </div>
                    <small>Time allowed for each student after starting.</small>
                  </div>

                  <div className="field">
                    <label htmlFor="exam-question-count">
                      Questions per student <span>*</span>
                    </label>
                    <div className="input-with-icon">
                      <FileText size={16} />
                      <input
                        id="exam-question-count"
                        className="field-control"
                        type="number"
                        min="1"
                        required
                        value={form.questionCount}
                        onChange={(event) =>
                          updateForm(
                            "questionCount",
                            Number(event.target.value),
                          )
                        }
                      />
                    </div>
                    <small>
                      Questions each student receives from the question bank.
                    </small>
                  </div>

                  <div className="field">
                    <label htmlFor="exam-total-marks">
                      Total examination marks <span>*</span>
                    </label>
                    <div className="input-with-icon">
                      <GraduationCap size={17} />
                      <input
                        id="exam-total-marks"
                        className="field-control"
                        type="number"
                        min="1"
                        required
                        value={form.totalMarks}
                        onChange={(event) =>
                          updateForm("totalMarks", Number(event.target.value))
                        }
                      />
                    </div>
                    <small>Maximum score for the complete examination.</small>
                    </div>
                  </div>

                  <div className="field-grid two-columns weight-config-grid">
                    <div className="field">
                      <label htmlFor="exam-objective-weight">CBT objective score (%)</label>
                      <input
                        id="exam-objective-weight"
                        className="field-control"
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        required
                        value={form.objectiveWeight}
                        onChange={(event) =>
                          updateFormWeight("objectiveWeight", event.target.value)
                        }
                      />
                      <small>Percentage of the final score earned from automatically marked CBT questions.</small>
                    </div>
                    <div className="field">
                      <label htmlFor="exam-theory-weight">Written examination score (%)</label>
                      <input
                        id="exam-theory-weight"
                        className="field-control"
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        required
                        value={form.theoryWeight}
                        onChange={(event) =>
                          updateFormWeight("theoryWeight", event.target.value)
                        }
                      />
                      <small>Percentage of the final score earned in the separate paper-based examination. Teachers enter each student’s mark out of 100. Both percentages total 100%.</small>
                    </div>
                  </div>
                </section>

                <section className="form-section">
                <div className="section-heading">
                  <span className="section-number">04</span>
                  <div>
                    <h3>Examination availability</h3>
                    <p>
                      Choose when students may start. Each student&apos;s timer
                      starts individually.
                    </p>
                  </div>
                </div>

                <div className="field-grid two-columns">
                  <div className="field">
                    <label htmlFor="exam-start">
                      Start window opens <span>*</span>
                    </label>
                    <div className="input-with-icon">
                      <CalendarDays size={16} />
                      <input
                        id="exam-start"
                        className="field-control"
                        required
                        type="datetime-local"
                        value={form.startWindowAt}
                        onChange={(event) =>
                          updateForm("startWindowAt", event.target.value)
                        }
                      />
                    </div>
                    <small>
                      The earliest date and time a student can start.
                    </small>
                  </div>

                  <div className="field">
                    <label htmlFor="exam-end">
                      Last permitted start time <span>*</span>
                    </label>
                    <div className="input-with-icon">
                      <CalendarDays size={16} />
                      <input
                        id="exam-end"
                        className="field-control"
                        required
                        type="datetime-local"
                        value={form.startWindowEnd}
                        onChange={(event) =>
                          updateForm("startWindowEnd", event.target.value)
                        }
                      />
                    </div>
                    <small>
                      Students cannot begin a new attempt after this time.
                    </small>
                  </div>
                </div>
              </section>

              <section className="form-section">
                <div className="section-heading">
                  <span className="section-number">05</span>
                  <div>
                    <h3>Written assessment marking period</h3>
                    <p>
                      Optional dates that control when teachers can mark written
                      answers.
                    </p>
                  </div>
                </div>

                <div className="field-grid two-columns">
                  <div className="field">
                    <label htmlFor="marking-start">Marking opens</label>
                    <div className="input-with-icon">
                      <CalendarDays size={16} />
                      <input
                        id="marking-start"
                        className="field-control"
                        type="datetime-local"
                        value={form.markingStartAt}
                        onChange={(event) =>
                          updateForm("markingStartAt", event.target.value)
                        }
                      />
                    </div>
                    <small>Optional opening date for written assessment marking.</small>
                  </div>

                  <div className="field">
                    <label htmlFor="marking-end">Marking deadline</label>
                    <div className="input-with-icon">
                      <CalendarDays size={16} />
                      <input
                        id="marking-end"
                        className="field-control"
                        type="datetime-local"
                        value={form.markingEndAt}
                        onChange={(event) =>
                          updateForm("markingEndAt", event.target.value)
                        }
                      />
                    </div>
                    <small>
                      Optional deadline after which written assessment marks cannot be
                      changed.
                    </small>
                  </div>
                </div>
              </section>

              <section className="form-section last-form-section">
                <div className="section-heading">
                  <span className="section-number">06</span>
                  <div>
                    <h3>Instructions and examination fee</h3>
                    <p>
                      Add guidance for students and configure an optional
                      separate fee.
                    </p>
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="exam-instructions">
                    Instructions for students
                  </label>
                  <textarea
                    id="exam-instructions"
                    className="field-control textarea-control"
                    rows={4}
                    placeholder="Example: Read each question carefully. Select the correct answer. Do not refresh or close the examination page while answering."
                    value={form.instructions}
                    onChange={(event) =>
                      updateForm("instructions", event.target.value)
                    }
                  />
                  <small>
                    These instructions will be displayed before students begin.
                  </small>
                </div>

                <div className="fee-panel">
                  <label className="fee-toggle">
                    <input
                      type="checkbox"
                      checked={form.requireFee}
                      onChange={(event) =>
                        updateForm("requireFee", event.target.checked)
                      }
                    />
                    <span className="fee-checkbox">
                      <Check size={13} />
                    </span>
                    <span>
                      <strong>Require an examination fee</strong>
                      <small>
                        Enable this only when students must pay a separate fee
                        to participate.
                      </small>
                    </span>
                  </label>

                  {form.requireFee && (
                    <div className="field fee-amount-field">
                      <label htmlFor="exam-fee">
                        Examination fee (₦) <span>*</span>
                      </label>
                      <input
                        id="exam-fee"
                        className="field-control"
                        type="number"
                        min="1"
                        required
                        value={form.feeAmount}
                        onChange={(event) =>
                          updateForm("feeAmount", Number(event.target.value))
                        }
                      />
                      <small>
                        Individual student payment verification is required
                        before access codes can be issued.
                      </small>
                    </div>
                  )}
                </div>
              </section>

              <div className="form-footer">
                <div className="form-footer-note">
                  <ShieldCheck size={16} />
                  Review the details before creating the examination.
                </div>
                <button
                  type="submit"
                  className="button button-primary create-button"
                  disabled={
                    creating ||
                    loadingSchools ||
                    !selectedSchoolId ||
                    !classes.length ||
                    !subjects.length ||
                    !sessions.length
                  }
                >
                  {creating ? (
                    <Loader2 size={17} className="spin" />
                  ) : (
                    <Plus size={17} />
                  )}
                  {creating ? "Creating examination..." : "Create examination"}
                  {!creating && <ArrowUpRight size={16} />}
                </button>
              </div>
            </form>
          )}

          {!loadingOptions &&
            selectedSchoolId &&
            (!classes.length || !subjects.length || !sessions.length) && (
              <div className="notice notice-warning">
                <AlertCircle size={18} />
                <span>
                  <strong>Some academic records are missing.</strong>{" "}
                  {[
                    !classes.length ? "No active classes were returned." : "",
                    !subjects.length ? "No subjects were returned." : "",
                    !sessions.length
                      ? "No academic sessions were returned."
                      : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}{" "}
                  Check Academic Management for{" "}
                  <strong>{selectedSchoolName}</strong> before creating an
                  examination.
                </span>
              </div>
            )}
        </section>

        <section className="exam-list-section">
          <div className="list-heading">
            <div>
              <div className="eyebrow list-eyebrow">MANAGEMENT</div>
              <h2>Your examinations</h2>
              <p>
                Open an examination, view its student codes or manage its
                status.
              </p>
              <div className="managing-school-badge">
                <School size={14} />
                <span>
                  Managing examinations for:{" "}
                  <strong>{selectedSchoolName}</strong>
                </span>
              </div>
            </div>
            <div className="exam-count">
              <Layers3 size={16} />
              {exams.length}{" "}
              {exams.length === 1 ? "examination" : "examinations"}
            </div>
          </div>

          {loading ? (
            <div className="glass-panel loading-card">
              <Loader2 size={24} className="spin" />
              <span>Loading examinations...</span>
            </div>
          ) : exams.length === 0 ? (
            <div className="glass-panel empty-state">
              <div className="empty-icon">
                <GraduationCap size={26} />
              </div>
              <h3>No examinations created yet</h3>
              <p>
                Use the form above to create your first examination for{" "}
                <strong>{selectedSchoolName}</strong>. You can then add
                questions, activate it and issue student access codes.
              </p>
            </div>
          ) : (
            <div className="exam-card-list">
              {exams.map((exam) => {
                const isProcessing = processingExamId === exam._id;

                return (
                  <article className="glass-panel exam-card" key={exam._id}>
                    <div className="exam-card-top">
                      <div className="exam-card-title-block">
                        <div className="exam-title-row">
                          <h3>{exam.title}</h3>
                          <span
                            className={`status-pill ${getStatusClass(
                              exam.status,
                            )}`}
                          >
                            <span /> {exam.status}
                          </span>
                        </div>
                        <div className="exam-subject-line">
                          <GraduationCap size={15} />
                          {getExamSubject(exam)}
                        </div>
                        <div className="exam-class-line">
                          <Users size={15} />
                          <span>{getExamClasses(exam)}</span>
                        </div>
                      </div>

                      <div className="exam-quick-mark">
                        <strong>{exam.totalMarks}</strong>
                        <span>total marks</span>
                      </div>
                    </div>

                    <div className="exam-meta-grid">
                      <div className="exam-meta-item">
                        <span>QUESTIONS PER STUDENT</span>
                        <strong>
                          <FileText size={14} /> {exam.questionCount}
                        </strong>
                      </div>
                      <div className="exam-meta-item">
                        <span>DURATION</span>
                        <strong>
                          <Clock size={14} /> {exam.durationMinutes} minutes
                        </strong>
                      </div>
                      <div className="exam-meta-item">
                        <span>START WINDOW OPENS</span>
                        <strong>
                          <CalendarDays size={14} />{" "}
                          {formatDate(exam.startWindowAt)}
                        </strong>
                      </div>
                      <div className="exam-meta-item">
                        <span>LAST PERMITTED START</span>
                        <strong>
                          <CalendarDays size={14} />{" "}
                          {formatDate(exam.startWindowEnd)}
                        </strong>
                      </div>
                    </div>

                    <div className="exam-weight-row">
                      <div className="exam-weight-value">
                        <span>OBJECTIVE</span>
                        <strong>{Number(exam.objectiveWeight ?? 50)}%</strong>
                      </div>
                      <div className="exam-weight-value">
                        <span>WRITTEN</span>
                        <strong>{Number(exam.theoryWeight ?? 50)}%</strong>
                      </div>
                      <small>CBT contains objective questions only. Teachers enter the separate written-paper mark.</small>
                    </div>

                    {editingWeights?.examId === exam._id && (
                      <div className="weight-editor">
                        <div className="field-grid two-columns">
                          <div className="field">
                            <label htmlFor={`edit-objective-${exam._id}`}>Objective weight (%)</label>
                            <input
                              id={`edit-objective-${exam._id}`}
                              className="field-control"
                              type="number"
                              min="0"
                              max="100"
                              step="1"
                              value={editingWeights.objectiveWeight}
                              onChange={(event) =>
                                updateEditingWeight("objectiveWeight", event.target.value)
                              }
                            />
                          </div>
                          <div className="field">
                            <label htmlFor={`edit-theory-${exam._id}`}>Written assessment (%)</label>
                            <input
                              id={`edit-theory-${exam._id}`}
                              className="field-control"
                              type="number"
                              min="0"
                              max="100"
                              step="1"
                              value={editingWeights.theoryWeight}
                              onChange={(event) =>
                                updateEditingWeight("theoryWeight", event.target.value)
                              }
                            />
                          </div>
                        </div>
                        <small className="weight-editor-note">
                          Both percentages must total 100%. This update is limited to draft examinations with no student attempts. The written component is marked separately by teachers.
                        </small>
                        <div className="weight-editor-actions">
                          <button
                            type="button"
                            className="button button-glass action-button"
                            onClick={() => setEditingWeights(null)}
                            disabled={savingWeightsExamId === exam._id}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="button button-primary action-button"
                            onClick={() => void saveExamWeights(exam._id)}
                            disabled={savingWeightsExamId === exam._id}
                          >
                            {savingWeightsExamId === exam._id ? "Saving..." : "Save weights"}
                          </button>
                        </div>
                      </div>
                    )}

                    {exam.requireFee && (
                      <div className="fee-warning">
                        This examination requires a fee of ₦
                        {(exam.feeAmount || 0).toLocaleString()}.
                        Student-by-student payment verification is required
                        before access codes can be issued.
                      </div>
                    )}

                    <div className="exam-actions">
                      <Link
                        href={`/dashboard/examinations/${exam._id}`}
                        className="button button-primary action-button"
                      >
                        <Eye size={16} />
                        Details
                        <ArrowUpRight
                          size={14}
                          className="button-trailing-icon"
                        />
                      </Link>

                      <Link
                        href={`/dashboard/examinations/${exam._id}/codes`}
                        className="button button-glass action-button"
                      >
                        <Users size={16} />
                        View Student Codes
                      </Link>

                      {exam.status === "draft" && (
                        <button
                          type="button"
                          className="button button-glass action-button"
                          onClick={() => beginWeightEdit(exam)}
                          disabled={isProcessing || savingWeightsExamId === exam._id}
                        >
                          Edit weights
                        </button>
                      )}

                      {exam.status === "draft" && (
                        <button
                          type="button"
                          className="button button-glass action-button"
                          onClick={() => void action(exam._id, "activate")}
                          disabled={isProcessing}
                        >
                          {isProcessing ? (
                            <Loader2 size={16} className="spin" />
                          ) : (
                            <Play size={16} />
                          )}
                          Activate
                        </button>
                      )}

                      {exam.status === "active" && (
                        <>
                          <button
                            type="button"
                            className="button button-glass action-button"
                            onClick={() => void issueCodes(exam)}
                            disabled={!!exam.requireFee || isProcessing}
                            title={
                              exam.requireFee
                                ? "Individual fee verification is not yet connected."
                                : "Generate student access codes"
                            }
                          >
                            {isProcessing ? (
                              <Loader2 size={16} className="spin" />
                            ) : (
                              <Download size={16} />
                            )}
                            Issue Codes
                          </button>

                          <button
                            type="button"
                            className="button button-danger action-button"
                            onClick={() => void action(exam._id, "close")}
                            disabled={isProcessing}
                          >
                            {isProcessing ? (
                              <Loader2 size={16} className="spin" />
                            ) : (
                              <Lock size={16} />
                            )}
                            Close Examination
                          </button>
                        </>
                      )}

                      <Link
                        href={`/dashboard/examinations/marking?exam=${exam._id}`}
                        className="button button-glass action-button"
                      >
                        <FileText size={16} />
                        Written Assessment Marks
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <style jsx>{`
        .exam-page {
          position: relative;
          isolation: isolate;
          min-height: 100%;
          padding: 32px 22px 80px;
          color: #172033;
          background:
            radial-gradient(
              circle at 8% 2%,
              rgba(192, 132, 252, 0.18),
              transparent 32%
            ),
            radial-gradient(
              circle at 95% 18%,
              rgba(147, 51, 234, 0.12),
              transparent 30%
            ),
            radial-gradient(
              circle at 55% 55%,
              rgba(168, 85, 247, 0.05),
              transparent 52%
            ),
            linear-gradient(180deg, #fbf9ff 0%, #f7f4fd 55%, #f4f1fb 100%);
          overflow: hidden;
        }

        .page-content {
          position: relative;
          z-index: 1;
          width: min(100%, 1240px);
          margin: 0 auto;
        }

        .page-orb {
          position: absolute;
          z-index: -1;
          border-radius: 999px;
          pointer-events: none;
          filter: blur(4px);
        }

        .page-orb-one {
          width: 320px;
          height: 320px;
          top: 220px;
          right: -170px;
          background: radial-gradient(
            circle,
            rgba(192, 132, 252, 0.16),
            transparent 70%
          );
        }

        .page-orb-two {
          width: 260px;
          height: 260px;
          top: 1000px;
          left: -150px;
          background: radial-gradient(
            circle,
            rgba(124, 58, 237, 0.11),
            transparent 70%
          );
        }

        .page-orb-three {
          width: 200px;
          height: 200px;
          top: 640px;
          left: 45%;
          background: radial-gradient(
            circle,
            rgba(168, 85, 247, 0.07),
            transparent 70%
          );
        }

        .page-header,
        .list-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .page-header {
          margin-bottom: 26px;
        }

        .header-controls {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 0 1 auto;
        }

        .page-heading h1 {
          margin: 6px 0 0;
          font-size: clamp(28px, 3.2vw, 38px);
          line-height: 1.1;
          letter-spacing: -1.2px;
          font-weight: 800;
          background: linear-gradient(135deg, #1e1b2e 0%, #4c1d95 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .page-heading p,
        .list-heading p {
          margin: 9px 0 0;
          color: #6b7280;
          font-size: 14px;
          line-height: 1.6;
        }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #7c3aed;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.4px;
        }

        .eyebrow-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #9333ea;
          box-shadow: 0 0 0 4px rgba(147, 51, 234, 0.12);
        }

        /* ---------- School selector ---------- */
        .school-selector {
          position: relative;
          flex: 0 1 340px;
          min-width: 260px;
        }

        .school-selector-trigger {
          display: flex;
          align-items: center;
          gap: 11px;
          width: 100%;
          min-height: 56px;
          padding: 9px 13px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 16px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.82) 0%,
            rgba(250, 245, 255, 0.55) 100%
          );
          box-shadow:
            0 10px 28px rgba(35, 24, 70, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(255, 255, 255, 0.35);
          backdrop-filter: blur(22px) saturate(170%);
          -webkit-backdrop-filter: blur(22px) saturate(170%);
          cursor: pointer;
          text-align: left;
          transition:
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            transform 0.14s ease;
        }

        .school-selector-trigger:hover:not(:disabled) {
          border-color: rgba(196, 181, 253, 0.9);
          box-shadow:
            0 14px 34px rgba(124, 58, 237, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          transform: translateY(-1px);
        }

        .school-selector-trigger:focus-visible {
          outline: 3px solid rgba(147, 51, 234, 0.22);
          outline-offset: 2px;
        }

        .school-selector-trigger:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .school-selector-icon {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          flex: 0 0 36px;
          border-radius: 11px;
          color: #fff;
          background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
          box-shadow:
            0 6px 14px rgba(124, 58, 237, 0.26),
            inset 0 1px 0 rgba(255, 255, 255, 0.35);
        }

        .school-selector-copy {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
          flex: 1;
        }

        .school-selector-copy small {
          color: #8a7fa3;
          font-size: 8.5px;
          font-weight: 850;
          letter-spacing: 1px;
        }

        .school-selector-copy strong {
          overflow: hidden;
          color: #2a2040;
          font-size: 12.5px;
          font-weight: 800;
          line-height: 1.3;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .school-selector-chevron {
          flex: 0 0 auto;
          color: #8b73c4;
          transition: transform 0.2s ease;
        }

        .school-selector-chevron.open {
          transform: rotate(180deg);
        }

        .school-dropdown {
          position: absolute;
          top: calc(100% + 9px);
          right: 0;
          z-index: 60;
          width: min(100%, 360px);
          min-width: 280px;
          padding: 8px;
          border: 1px solid rgba(255, 255, 255, 0.95);
          border-radius: 18px;
          background: linear-gradient(
            145deg,
            rgba(255, 255, 255, 0.94) 0%,
            rgba(247, 243, 255, 0.86) 100%
          );
          box-shadow:
            0 24px 64px rgba(35, 24, 70, 0.18),
            0 4px 14px rgba(124, 58, 237, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px) saturate(180%);
          animation: dropdownIn 0.16s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes dropdownIn {
          from {
            opacity: 0;
            transform: translateY(-6px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .school-dropdown-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          padding: 8px 10px 7px;
          color: #7c3aed;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 0.9px;
          text-transform: uppercase;
        }

        .school-dropdown-header small {
          color: #8a91a0;
          font-size: 8.5px;
          font-weight: 750;
          letter-spacing: 0.4px;
        }

        .school-dropdown-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
          max-height: 270px;
          overflow: auto;
          padding: 1px;
        }

        .school-dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 10px 11px;
          border: 1px solid transparent;
          border-radius: 12px;
          background: transparent;
          color: #30384a;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.35;
          text-align: left;
          cursor: pointer;
          transition:
            background 0.15s ease,
            border-color 0.15s ease,
            color 0.15s ease,
            box-shadow 0.15s ease;
        }

        .school-dropdown-item:hover {
          border-color: rgba(196, 181, 253, 0.55);
          background: rgba(243, 232, 255, 0.7);
          color: #5b21b6;
        }

        .school-dropdown-item.active {
          border-color: rgba(167, 139, 250, 0.8);
          background: linear-gradient(
            135deg,
            rgba(243, 232, 255, 0.96),
            rgba(233, 213, 255, 0.68)
          );
          color: #4c1d95;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 4px 12px rgba(124, 58, 237, 0.08);
        }

        .school-option-icon {
          display: grid;
          place-items: center;
          width: 28px;
          height: 28px;
          flex: 0 0 28px;
          border-radius: 9px;
          background: rgba(124, 58, 237, 0.1);
          color: #7c3aed;
        }

        .school-option-name {
          flex: 1;
          min-width: 0;
          overflow-wrap: anywhere;
        }

        .school-option-check {
          display: grid;
          place-items: center;
          width: 22px;
          height: 22px;
          flex: 0 0 22px;
          border-radius: 50%;
          background: rgba(124, 58, 237, 0.14);
          color: #7c3aed;
        }

        .managing-school-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          max-width: 100%;
          margin-top: 11px;
          padding: 7px 11px;
          border: 1px solid rgba(196, 181, 253, 0.55);
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(250, 245, 255, 0.92),
            rgba(243, 232, 255, 0.55)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 3px 8px rgba(124, 58, 237, 0.05);
          color: #5b3d91;
          font-size: 10.5px;
          line-height: 1.4;
        }

        .managing-school-badge :global(svg) {
          flex: 0 0 auto;
          color: #7c3aed;
        }

        .managing-school-badge strong {
          color: #4c1d95;
          font-weight: 800;
          overflow-wrap: anywhere;
        }

        /* ---------- Liquid glass panels ---------- */
        .glass-panel {
          position: relative;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(255, 255, 255, 0.42) 100%
          );
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 24px;
          box-shadow:
            0 24px 70px rgba(35, 24, 70, 0.09),
            0 3px 12px rgba(35, 24, 70, 0.04),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(255, 255, 255, 0.35);
          backdrop-filter: blur(28px) saturate(180%);
          -webkit-backdrop-filter: blur(28px) saturate(180%);
        }

        .create-panel {
          padding: 26px;
        }

        .panel-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 22px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.7);
        }

        .panel-icon {
          display: grid;
          place-items: center;
          width: 46px;
          height: 46px;
          flex: 0 0 46px;
          border-radius: 15px;
          color: #fff;
          background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%);
          box-shadow:
            0 8px 20px rgba(124, 58, 237, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 0.35);
        }

        .panel-heading h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.35px;
        }

        .panel-heading p {
          margin: 4px 0 0;
          color: #778196;
          font-size: 12px;
          line-height: 1.5;
        }

        .panel-tag {
          margin-left: auto;
          padding: 7px 11px;
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(243, 232, 255, 0.95),
            rgba(233, 213, 255, 0.6)
          );
          border: 1px solid rgba(196, 181, 253, 0.6);
          color: #7c3aed;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 1px;
        }

        .exam-form {
          padding-top: 3px;
        }

        .form-section {
          padding: 24px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.65);
        }

        .last-form-section {
          border-bottom: 0;
          padding-bottom: 8px;
        }

        .section-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 19px;
        }

        .section-number {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          flex: 0 0 32px;
          border-radius: 10px;
          color: #7c3aed;
          background: linear-gradient(
            145deg,
            rgba(243, 232, 255, 0.95),
            rgba(233, 213, 255, 0.65)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 3px 8px rgba(124, 58, 237, 0.08);
          font-size: 10px;
          font-weight: 850;
        }

        .section-heading h3 {
          margin: 0;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: -0.15px;
        }

        .section-heading p {
          margin: 4px 0 0;
          color: #8790a1;
          font-size: 11px;
          line-height: 1.5;
        }

        .selection-count {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-left: auto;
          padding: 8px 12px;
          border: 1px solid rgba(196, 181, 253, 0.55);
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(250, 245, 255, 0.9),
            rgba(243, 232, 255, 0.55)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 3px 8px rgba(124, 58, 237, 0.06);
          color: #7c3aed;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
        }

        .field-grid {
          display: grid;
          gap: 18px;
        }

        .details-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .three-columns {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .two-columns {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .field {
          min-width: 0;
        }

        .field-full {
          grid-column: 1 / -1;
        }

        .field label {
          display: block;
          margin-bottom: 7px;
          color: #344054;
          font-size: 12px;
          font-weight: 750;
        }

        .field label span {
          color: #9333ea;
        }

        .field small {
          display: block;
          margin-top: 6px;
          color: #8790a1;
          font-size: 10.5px;
          line-height: 1.5;
        }

        .field-control {
          display: block;
          width: 100%;
          min-width: 0;
          min-height: 46px;
          padding: 10px 13px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 12px;
          outline: none;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.85),
            rgba(255, 255, 255, 0.55)
          );
          color: #172033;
          font: inherit;
          font-size: 13px;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            inset 0 -1px 2px rgba(22, 27, 45, 0.03),
            0 3px 10px rgba(22, 27, 45, 0.03);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition:
            border-color 0.18s ease,
            box-shadow 0.18s ease,
            background 0.18s ease;
        }

        .field-control:hover:not(:disabled) {
          border-color: rgba(196, 181, 253, 0.8);
        }

        .field-control:focus {
          border-color: #a78bfa;
          background: #fff;
          box-shadow:
            0 0 0 3px rgba(147, 51, 234, 0.13),
            0 6px 16px rgba(22, 27, 45, 0.05),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .field-control:disabled {
          cursor: not-allowed;
          background: rgba(243, 244, 248, 0.7);
          color: #9aa1af;
        }

        .field-control::placeholder {
          color: #a2a9b7;
        }

        .textarea-control {
          min-height: 108px;
          resize: vertical;
          line-height: 1.55;
        }

        .input-with-icon {
          position: relative;
        }

        .input-with-icon > :global(svg) {
          position: absolute;
          z-index: 1;
          top: 50%;
          left: 13px;
          transform: translateY(-50%);
          color: #9b83c8;
          pointer-events: none;
        }

        .input-with-icon .field-control {
          padding-left: 40px;
        }

        /* ---------- Class picker ---------- */
        .class-picker {
          padding: 14px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 18px;
          background: linear-gradient(
            145deg,
            rgba(250, 248, 255, 0.75),
            rgba(255, 255, 255, 0.45)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 6px 20px rgba(35, 24, 70, 0.04);
          backdrop-filter: blur(16px) saturate(160%);
          -webkit-backdrop-filter: blur(16px) saturate(160%);
        }

        .class-picker-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .class-search-wrap {
          display: flex;
          align-items: center;
          gap: 9px;
          width: min(100%, 370px);
          min-height: 42px;
          padding: 0 12px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 12px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.9),
            rgba(255, 255, 255, 0.6)
          );
          color: #9886b7;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 2px 8px rgba(35, 24, 70, 0.04);
        }

        .class-search-wrap input {
          width: 100%;
          min-width: 0;
          padding: 9px 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #172033;
          font: inherit;
          font-size: 12.5px;
        }

        .class-search-wrap input::placeholder {
          color: #a2a9b7;
        }

        .class-search-wrap button {
          display: grid;
          place-items: center;
          width: 26px;
          height: 26px;
          border: 0;
          border-radius: 8px;
          background: rgba(243, 238, 251, 0.9);
          color: #7c3aed;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .class-search-wrap button:hover {
          background: #ede5fb;
        }

        .class-picker-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }

        .text-action {
          padding: 7px 10px;
          border: 1px solid rgba(255, 255, 255, 0.7);
          border-radius: 9px;
          background: rgba(255, 255, 255, 0.55);
          color: #7c3aed;
          font-size: 11px;
          font-weight: 800;
          cursor: pointer;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 2px 6px rgba(124, 58, 237, 0.05);
          transition:
            background 0.15s ease,
            color 0.15s ease,
            transform 0.12s ease;
        }

        .text-action:hover:not(:disabled) {
          background: #fff;
          color: #5b21b6;
          transform: translateY(-1px);
        }

        .text-action:active:not(:disabled) {
          transform: translateY(0);
        }

        .text-action:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .text-action-muted {
          color: #7b8494;
        }

        .action-separator {
          display: none;
        }

        .selected-class-list {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin: 12px 0 3px;
        }

        .selected-class-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          max-width: 100%;
          padding: 7px 7px 7px 11px;
          border: 1px solid rgba(196, 181, 253, 0.55);
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(243, 232, 255, 0.95),
            rgba(233, 213, 255, 0.6)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.9),
            0 3px 8px rgba(124, 58, 237, 0.08);
          color: #6d28d9;
          font-size: 10.5px;
          font-weight: 750;
        }

        .selected-class-chip button {
          display: grid;
          place-items: center;
          width: 20px;
          height: 20px;
          flex: 0 0 20px;
          padding: 0;
          border: 0;
          border-radius: 50%;
          background: rgba(124, 58, 237, 0.13);
          color: #6d28d9;
          cursor: pointer;
          transition: background 0.15s ease;
        }

        .selected-class-chip button:hover {
          background: rgba(124, 58, 237, 0.22);
        }

        .class-option-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 8px;
          max-height: 260px;
          overflow: auto;
          margin-top: 12px;
          padding: 2px 2px 3px;
        }

        .class-option {
          position: relative;
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 0;
          min-height: 56px;
          padding: 11px 13px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 13px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.82),
            rgba(255, 255, 255, 0.5)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 2px 8px rgba(35, 24, 70, 0.03);
          cursor: pointer;
          transition:
            border-color 0.16s ease,
            background 0.16s ease,
            box-shadow 0.16s ease,
            transform 0.12s ease;
        }

        .class-option:hover {
          border-color: rgba(196, 181, 253, 0.9);
          background: #fff;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 6px 16px rgba(124, 58, 237, 0.08);
        }

        .class-option:active {
          transform: scale(0.985);
        }

        .class-option-selected {
          border-color: rgba(167, 139, 250, 0.95);
          background: linear-gradient(
            135deg,
            rgba(250, 245, 255, 0.98),
            rgba(243, 232, 255, 0.75)
          );
          box-shadow:
            0 6px 16px rgba(124, 58, 237, 0.11),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .class-option input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .custom-check {
          display: grid;
          place-items: center;
          width: 21px;
          height: 21px;
          flex: 0 0 21px;
          border: 1.5px solid #c8cbd6;
          border-radius: 7px;
          background: #fff;
          color: white;
          transition:
            border-color 0.16s ease,
            background 0.16s ease;
        }

        .custom-check :global(svg) {
          transform: scale(0);
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .class-option-selected .custom-check {
          border-color: #7c3aed;
          background: linear-gradient(135deg, #a855f7, #7c3aed);
          box-shadow: 0 3px 8px rgba(124, 58, 237, 0.3);
        }

        .class-option-selected .custom-check :global(svg) {
          transform: scale(1);
        }

        .class-option input:focus-visible + .custom-check {
          outline: 3px solid rgba(147, 51, 234, 0.2);
          outline-offset: 2px;
        }

        .class-option-copy {
          display: flex;
          flex-direction: column;
          min-width: 0;
          gap: 3px;
          flex: 1;
        }

        .class-option-copy strong {
          overflow: hidden;
          color: #30384a;
          font-size: 12px;
          font-weight: 750;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .class-option-selected .class-option-copy strong {
          color: #4c1d95;
        }

        .class-option-copy small {
          color: #969dad;
          font-size: 9.5px;
        }

        .class-option-tick {
          display: none;
        }

        .class-picker-sticky-bar {
          display: none;
        }

        .picker-footnote {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          padding-top: 11px;
          border-top: 1px solid rgba(255, 255, 255, 0.7);
          color: #848b9a;
          font-size: 10px;
          line-height: 1.5;
        }

        .picker-footnote :global(svg) {
          flex: 0 0 auto;
          color: #8b5cf6;
        }

        .class-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 125px;
          padding: 18px;
          color: #8b91a0;
          text-align: center;
        }

        .class-empty :global(svg) {
          color: #a78bfa;
        }

        .class-empty strong {
          color: #50596a;
          font-size: 12px;
        }

        .class-empty span {
          max-width: 360px;
          font-size: 10.5px;
          line-height: 1.5;
        }

        .compact-empty {
          min-height: 75px;
          flex-direction: row;
        }

        /* ---------- Fee panel ---------- */
        .fee-panel {
          margin-top: 19px;
          padding: 15px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 15px;
          background: linear-gradient(
            135deg,
            rgba(250, 245, 255, 0.85),
            rgba(255, 255, 255, 0.55)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 4px 14px rgba(124, 58, 237, 0.05);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .fee-toggle {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          cursor: pointer;
        }

        .fee-toggle input {
          position: absolute;
          width: 1px;
          height: 1px;
          opacity: 0;
        }

        .fee-checkbox {
          display: grid;
          place-items: center;
          width: 20px;
          height: 20px;
          flex: 0 0 20px;
          margin-top: 1px;
          border: 1.5px solid #c8b5e7;
          border-radius: 7px;
          background: white;
          color: white;
          transition: all 0.16s ease;
        }

        .fee-checkbox :global(svg) {
          transform: scale(0);
          transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .fee-toggle input:checked + .fee-checkbox {
          border-color: #7c3aed;
          background: linear-gradient(135deg, #a855f7, #7c3aed);
          box-shadow: 0 3px 8px rgba(124, 58, 237, 0.3);
        }

        .fee-toggle input:checked + .fee-checkbox :global(svg) {
          transform: scale(1);
        }

        .fee-toggle input:focus-visible + .fee-checkbox {
          outline: 3px solid rgba(147, 51, 234, 0.2);
          outline-offset: 2px;
        }

        .fee-toggle strong {
          display: block;
          color: #4c1d95;
          font-size: 12px;
        }

        .fee-toggle small {
          display: block;
          margin-top: 4px;
          color: #8b73a8;
          font-size: 10.5px;
          line-height: 1.5;
        }

        .fee-amount-field {
          max-width: 350px;
          margin: 16px 0 0 31px;
        }

        .form-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-top: 22px;
          padding-top: 18px;
          border-top: 1px solid rgba(255, 255, 255, 0.7);
        }

        .form-footer-note {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #8a91a0;
          font-size: 10.5px;
        }

        .form-footer-note :global(svg) {
          color: #8b5cf6;
        }

        /* ---------- Buttons (Link-safe global under .exam-page) ---------- */
        .exam-page :global(.button) {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 10px 16px;
          border: 1px solid transparent;
          border-radius: 12px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 750;
          letter-spacing: 0.1px;
          line-height: 1.2;
          text-decoration: none;
          cursor: pointer;
          box-sizing: border-box;
          transition:
            transform 0.18s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.18s ease,
            background 0.18s ease,
            border-color 0.18s ease,
            color 0.18s ease;
        }

        .exam-page :global(.button:hover:not(:disabled)) {
          transform: translateY(-1.5px);
        }

        .exam-page :global(.button:active:not(:disabled)) {
          transform: translateY(0);
        }

        .exam-page :global(.button:focus-visible) {
          outline: 3px solid rgba(147, 51, 234, 0.22);
          outline-offset: 2px;
        }

        .exam-page :global(.button:disabled) {
          opacity: 0.45;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .exam-page :global(.button-primary) {
          color: #fff;
          border-color: rgba(255, 255, 255, 0.28);
          background: linear-gradient(
            135deg,
            #a855f7 0%,
            #9333ea 45%,
            #7c3aed 100%
          );
          box-shadow:
            0 8px 22px rgba(124, 58, 237, 0.3),
            0 2px 6px rgba(124, 58, 237, 0.18),
            inset 0 1px 0 rgba(255, 255, 255, 0.35),
            inset 0 -2px 8px rgba(76, 29, 149, 0.22);
        }

        .exam-page :global(.button-primary:hover:not(:disabled)) {
          box-shadow:
            0 12px 30px rgba(124, 58, 237, 0.4),
            0 3px 10px rgba(124, 58, 237, 0.24),
            inset 0 1px 0 rgba(255, 255, 255, 0.45),
            inset 0 -2px 8px rgba(76, 29, 149, 0.28);
        }

        .exam-page :global(.button-glass) {
          color: #4c3d68;
          border-color: rgba(255, 255, 255, 0.85);
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.82),
            rgba(255, 255, 255, 0.5)
          );
          box-shadow:
            0 4px 14px rgba(36, 26, 65, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(0, 0, 0, 0.02);
          backdrop-filter: blur(16px) saturate(160%);
          -webkit-backdrop-filter: blur(16px) saturate(160%);
        }

        .exam-page :global(.button-glass:hover:not(:disabled)) {
          color: #6d28d9;
          border-color: rgba(196, 181, 253, 0.9);
          background: #fff;
          box-shadow:
            0 8px 22px rgba(124, 58, 237, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .exam-page :global(.button-danger) {
          color: #b42335;
          border-color: rgba(255, 255, 255, 0.85);
          background: linear-gradient(
            135deg,
            rgba(255, 245, 246, 0.9),
            rgba(255, 235, 238, 0.65)
          );
          box-shadow:
            0 4px 14px rgba(185, 28, 45, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .exam-page :global(.button-danger:hover:not(:disabled)) {
          color: #9f1e2e;
          border-color: rgba(248, 190, 197, 0.95);
          background: #fff0f1;
          box-shadow:
            0 8px 20px rgba(185, 28, 45, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
        }

        .exam-page :global(.button svg) {
          flex: 0 0 auto;
        }

        .exam-page :global(.action-button) {
          min-height: 40px;
        }

        .exam-page :global(.button-trailing-icon) {
          margin-left: 1px;
          opacity: 0.85;
        }

        .create-button {
          min-height: 46px;
          padding: 12px 18px;
          font-size: 12.5px;
        }

        .refresh-button {
          min-width: 108px;
          min-height: 56px;
          border-radius: 16px;
        }

        /* ---------- Notices ---------- */
        .notice {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin: 0 0 17px;
          padding: 13px 14px;
          border: 1px solid;
          border-radius: 13px;
          font-size: 12px;
          line-height: 1.55;
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .notice > :global(svg) {
          flex: 0 0 auto;
          margin-top: 1px;
        }

        .notice-error {
          color: #9f2635;
          border-color: rgba(252, 190, 197, 0.85);
          background: rgba(255, 242, 243, 0.85);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .notice-success {
          color: #24734d;
          border-color: rgba(167, 226, 195, 0.85);
          background: rgba(239, 253, 245, 0.85);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .notice-warning {
          margin: 18px 0 0;
          color: #8a5a0a;
          border-color: rgba(245, 211, 139, 0.85);
          background: rgba(255, 250, 235, 0.9);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .notice-dismiss {
          display: grid;
          place-items: center;
          width: 24px;
          height: 24px;
          flex: 0 0 24px;
          margin: -2px -2px 0 auto;
          padding: 0;
          border: 0;
          border-radius: 7px;
          background: transparent;
          color: currentColor;
          cursor: pointer;
        }

        .notice-dismiss:hover {
          background: rgba(0, 0, 0, 0.05);
        }

        .loading-block,
        .loading-card {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 35px 15px;
          color: #7c8494;
          font-size: 12px;
        }

        .loading-card {
          min-height: 130px;
        }

        .spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* ---------- Exam list ---------- */
        .exam-list-section {
          margin-top: 40px;
        }

        .list-heading {
          margin-bottom: 17px;
        }

        .list-heading h2 {
          margin: 6px 0 0;
          font-size: 23px;
          letter-spacing: -0.6px;
          font-weight: 850;
          background: linear-gradient(135deg, #1e1b2e 0%, #4c1d95 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .list-heading p {
          margin-top: 6px;
          font-size: 12px;
        }

        .list-eyebrow {
          font-size: 9px;
        }

        .exam-count {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 14px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 999px;
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.8),
            rgba(255, 255, 255, 0.5)
          );
          color: #6e5b91;
          font-size: 11px;
          font-weight: 750;
          white-space: nowrap;
          box-shadow:
            0 6px 16px rgba(37, 24, 65, 0.05),
            inset 0 1px 0 rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }

        .exam-card-list {
          display: grid;
          gap: 14px;
        }

        .exam-card {
          padding: 22px;
          transition:
            transform 0.2s cubic-bezier(0.4, 0, 0.2, 1),
            box-shadow 0.2s ease,
            border-color 0.2s ease;
        }

        .exam-card:hover {
          transform: translateY(-3px);
          border-color: rgba(196, 181, 253, 0.8);
          box-shadow:
            0 28px 70px rgba(35, 24, 70, 0.11),
            0 4px 14px rgba(124, 58, 237, 0.06),
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(255, 255, 255, 0.4);
        }

        .exam-card-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
        }

        .exam-card-title-block {
          min-width: 0;
          flex: 1;
        }

        .exam-title-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 9px;
        }

        .exam-title-row h3 {
          margin: 0;
          color: #20283a;
          font-size: 15.5px;
          font-weight: 820;
          line-height: 1.45;
          letter-spacing: -0.2px;
          overflow-wrap: anywhere;
        }

        .status-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 9px;
          font-weight: 850;
          letter-spacing: 0.25px;
          text-transform: capitalize;
          white-space: nowrap;
          border: 1px solid transparent;
        }

        .status-pill > span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .status-active {
          color: #18764c;
          background: #e8f8ef;
          border-color: rgba(167, 226, 195, 0.7);
        }

        .status-closed {
          color: #b42335;
          background: #fff0f1;
          border-color: rgba(248, 190, 197, 0.7);
        }

        .status-published {
          color: #6d28d9;
          background: #f2eaff;
          border-color: rgba(196, 181, 253, 0.7);
        }

        .status-draft {
          color: #626d7f;
          background: #eef1f5;
          border-color: rgba(203, 213, 225, 0.7);
        }

        .exam-subject-line,
        .exam-class-line {
          display: flex;
          align-items: flex-start;
          gap: 7px;
          margin-top: 9px;
          color: #737d8e;
          font-size: 11px;
          line-height: 1.5;
        }

        .exam-subject-line :global(svg),
        .exam-class-line :global(svg) {
          flex: 0 0 auto;
          margin-top: 1px;
          color: #9b83c8;
        }

        .exam-class-line span {
          overflow-wrap: anywhere;
        }

        .exam-quick-mark {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          flex: 0 0 auto;
          padding: 10px 14px;
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 14px;
          background: linear-gradient(
            135deg,
            rgba(250, 247, 255, 0.9),
            rgba(243, 232, 255, 0.55)
          );
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            0 4px 12px rgba(124, 58, 237, 0.06);
        }

        .exam-quick-mark strong {
          color: #7c3aed;
          font-size: 20px;
          font-weight: 850;
          line-height: 1.1;
        }

        .exam-quick-mark span {
          margin-top: 3px;
          color: #9a8ab2;
          font-size: 9px;
        }

        .exam-meta-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 10px;
          margin-top: 17px;
          padding: 14px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.7);
          border-bottom: 1px solid rgba(255, 255, 255, 0.7);
        }

        .exam-meta-item {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 0;
        }

        .exam-meta-item > span {
          color: #9a9faf;
          font-size: 8.5px;
          font-weight: 850;
          letter-spacing: 0.7px;
        }

        .exam-meta-item strong {
          display: flex;
          align-items: flex-start;
          gap: 6px;
          color: #465064;
          font-size: 10.5px;
          font-weight: 700;
          line-height: 1.45;
          overflow-wrap: anywhere;
        }

        .exam-meta-item strong :global(svg) {
          flex: 0 0 auto;
          margin-top: 1px;
          color: #a28acb;
        }

        .exam-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 15px;
        }

        .exam-weight-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px 18px;
          padding: 12px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.7);
        }

        .exam-weight-value {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          color: #7b718f;
          font-size: 10px;
        }

        .exam-weight-value span {
          font-size: 8px;
          font-weight: 850;
          letter-spacing: 0.7px;
        }

        .exam-weight-value strong {
          color: #6d28d9;
          font-size: 12px;
          font-weight: 850;
        }

        .exam-weight-row > small {
          color: #8790a1;
          font-size: 10px;
        }

        .weight-editor {
          display: grid;
          gap: 12px;
          margin-top: 12px;
          padding: 15px;
          border: 1px solid rgba(196, 181, 253, 0.55);
          border-radius: 15px;
          background: linear-gradient(135deg, rgba(250, 245, 255, 0.9), rgba(255, 255, 255, 0.65));
        }

        .weight-config-grid {
          margin-top: 18px;
        }

        .weight-editor-note {
          color: #7b718f;
          font-size: 10.5px;
          line-height: 1.5;
        }

        .weight-editor-actions {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 8px;
        }

        .fee-warning {
          margin-top: 13px;
          padding: 11px 13px;
          border: 1px solid rgba(245, 211, 139, 0.85);
          border-radius: 11px;
          background: rgba(255, 250, 235, 0.9);
          color: #8a5a0a;
          font-size: 10.5px;
          line-height: 1.5;
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 46px 20px;
          text-align: center;
        }

        .empty-icon {
          display: grid;
          place-items: center;
          width: 56px;
          height: 56px;
          border-radius: 18px;
          background: linear-gradient(145deg, #f3e8ff, #e9d5ff);
          color: #7c3aed;
          box-shadow:
            0 10px 24px rgba(124, 58, 237, 0.12),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
        }

        .empty-state h3 {
          margin: 15px 0 0;
          font-size: 16px;
          font-weight: 800;
        }

        .empty-state p {
          max-width: 430px;
          margin: 8px 0 0;
          color: #81899a;
          font-size: 11.5px;
          line-height: 1.6;
        }

        .empty-state p strong {
          color: #5b3d91;
          font-weight: 800;
        }

        /* ---------- Responsive ---------- */
        @media (max-width: 900px) {
          .three-columns {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .exam-meta-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 640px) {
          .exam-page {
            padding: 22px 13px 55px;
          }
          .page-header {
            align-items: stretch;
            flex-direction: column;
            gap: 14px;
          }
          .header-controls {
            width: 100%;
            align-items: stretch;
            gap: 9px;
          }
          .school-selector {
            flex: 1 1 auto;
            min-width: 0;
          }
          .school-selector-trigger {
            min-height: 54px;
            padding: 8px 11px;
            gap: 9px;
            border-radius: 15px;
          }
          .school-selector-icon {
            width: 34px;
            height: 34px;
            flex-basis: 34px;
            border-radius: 10px;
          }
          .school-selector-copy strong {
            font-size: 12px;
          }
          .school-dropdown {
            left: 0;
            right: 0;
            width: 100%;
            min-width: 0;
            border-radius: 16px;
          }
          .school-dropdown-list {
            max-height: 240px;
          }
          .school-dropdown-item {
            min-height: 50px;
            padding: 11px 12px;
            font-size: 12.5px;
          }
          .school-option-icon {
            width: 30px;
            height: 30px;
            flex-basis: 30px;
          }
          .page-heading h1 {
            font-size: 30px;
          }
          .page-heading p {
            max-width: 290px;
            font-size: 12px;
          }
          .refresh-button {
            min-width: 48px;
            min-height: 54px;
            padding: 10px;
            font-size: 0;
            border-radius: 15px;
          }
          .refresh-button :global(svg) {
            width: 18px;
            height: 18px;
          }
          .create-panel {
            padding: 18px 14px;
            border-radius: 20px;
          }
          .panel-heading {
            gap: 10px;
            padding-bottom: 17px;
          }
          .panel-icon {
            width: 40px;
            height: 40px;
            flex-basis: 40px;
            border-radius: 13px;
          }
          .panel-heading h2 {
            font-size: 17px;
          }
          .panel-heading p {
            max-width: 220px;
            font-size: 10.5px;
          }
          .panel-tag {
            padding: 6px 8px;
            font-size: 8px;
          }
          .form-section {
            padding: 20px 0;
          }
          .section-heading {
            align-items: flex-start;
            gap: 9px;
            margin-bottom: 14px;
          }
          .section-heading p {
            max-width: 240px;
          }
          .selection-count {
            margin-left: auto;
            padding: 6px 9px;
            font-size: 9.5px;
          }
          .details-grid,
          .two-columns,
          .three-columns {
            grid-template-columns: minmax(0, 1fr);
            gap: 14px;
          }
          .class-picker {
            padding: 11px;
          }
          .class-picker-toolbar {
            align-items: stretch;
            flex-direction: column;
            gap: 9px;
          }
          .class-search-wrap {
            width: 100%;
            min-height: 44px;
          }
          .class-picker-actions {
            justify-content: flex-end;
            gap: 7px;
          }
          .text-action {
            flex: 1;
            padding: 10px 12px;
            font-size: 11.5px;
            border-radius: 10px;
            text-align: center;
          }
          .class-option-grid {
            grid-template-columns: minmax(0, 1fr);
            max-height: 320px;
            gap: 8px;
          }
          .class-option {
            min-height: 64px;
            padding: 13px 14px;
            gap: 13px;
            border-radius: 14px;
          }
          .custom-check {
            width: 24px;
            height: 24px;
            flex-basis: 24px;
            border-radius: 8px;
          }
          .class-option-copy strong {
            font-size: 13px;
          }
          .class-option-copy small {
            font-size: 10.5px;
          }
          .class-option-tick {
            display: grid;
            place-items: center;
            width: 20px;
            height: 20px;
            flex: 0 0 20px;
            border-radius: 50%;
            background: rgba(124, 58, 237, 0.12);
            color: #7c3aed;
          }
          .class-picker-sticky-bar {
            position: sticky;
            bottom: 10px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            margin-top: 12px;
            padding: 11px 13px;
            border: 1px solid rgba(255, 255, 255, 0.85);
            border-radius: 14px;
            background: linear-gradient(
              135deg,
              rgba(250, 245, 255, 0.96),
              rgba(243, 232, 255, 0.85)
            );
            box-shadow:
              0 -6px 24px rgba(35, 24, 70, 0.09),
              inset 0 1px 0 rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(20px) saturate(180%);
            -webkit-backdrop-filter: blur(20px) saturate(180%);
            z-index: 2;
          }
          .sticky-count {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            color: #4c1d95;
            font-size: 11.5px;
            font-weight: 750;
          }
          .sticky-count :global(svg) {
            color: #7c3aed;
          }
          .sticky-count strong {
            font-weight: 850;
            color: #6d28d9;
          }
          .sticky-clear {
            padding: 8px 14px;
            border: 1px solid rgba(196, 181, 253, 0.7);
            border-radius: 10px;
            background: #fff;
            color: #7c3aed;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
            box-shadow: 0 2px 8px rgba(124, 58, 237, 0.08);
            transition:
              background 0.15s ease,
              transform 0.12s ease;
          }
          .sticky-clear:active {
            transform: scale(0.96);
          }
          .selected-class-chip {
            font-size: 10px;
            padding: 6px 6px 6px 10px;
          }
          .fee-amount-field {
            margin-left: 0;
          }
          .form-footer {
            align-items: stretch;
            flex-direction: column;
          }
          .form-footer-note {
            justify-content: center;
          }
          .create-button {
            width: 100%;
            min-height: 48px;
          }
          .exam-list-section {
            margin-top: 32px;
          }
          .list-heading {
            align-items: flex-start;
            gap: 10px;
          }
          .list-heading h2 {
            font-size: 21px;
          }
          .list-heading p {
            max-width: 250px;
            font-size: 10.5px;
          }
          .managing-school-badge {
            font-size: 10px;
            padding: 7px 10px;
            border-radius: 12px;
          }
          .exam-count {
            padding: 8px 10px;
            font-size: 9.5px;
          }
          .exam-card {
            padding: 16px 14px;
            border-radius: 18px;
          }
          .exam-card-top {
            gap: 10px;
          }
          .exam-title-row h3 {
            font-size: 14px;
          }
          .exam-quick-mark {
            padding: 8px 10px;
            border-radius: 12px;
          }
          .exam-quick-mark strong {
            font-size: 17px;
          }
          .exam-meta-grid {
            gap: 12px 8px;
            padding: 12px 0;
          }
          .exam-meta-item > span {
            font-size: 7.5px;
          }
          .exam-meta-item strong {
            font-size: 10px;
          }
          .exam-actions {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
          }
          .exam-actions > :global(:first-child) {
            grid-column: 1 / -1;
          }
          .exam-page :global(.action-button) {
            width: 100%;
            min-height: 44px;
            padding: 9px 8px;
            gap: 6px;
            font-size: 10.5px;
          }
          .exam-page :global(.action-button svg) {
            width: 15px;
            height: 15px;
          }
          .exam-page :global(.button-trailing-icon) {
            display: none;
          }
          .notice {
            font-size: 11px;
          }
        }

        @media (max-width: 380px) {
          .exam-page {
            padding-right: 10px;
            padding-left: 10px;
          }
          .panel-tag {
            display: none;
          }
          .selection-count {
            font-size: 8.5px;
          }
          .exam-actions {
            grid-template-columns: minmax(0, 1fr);
          }
          .exam-page :global(.action-button) {
            justify-content: flex-start;
            padding-left: 14px;
            font-size: 11.5px;
          }
          .exam-meta-grid {
            grid-template-columns: minmax(0, 1fr);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .exam-page :global(.button),
          .exam-card,
          .field-control,
          .class-option,
          .class-option-tick,
          .sticky-clear,
          .school-selector-trigger,
          .school-dropdown {
            transition: none;
            animation: none;
          }
          .spin {
            animation-duration: 2s;
          }
        }
      `}</style>
    </main>
  );
}
