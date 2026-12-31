"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  FileText,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./coverage.module.css";

const SCHOOL_STORAGE_KEY = "great-achievers:selected-school-id";
const PAGE_SIZE = 50;

type CoverageStatus = "covered" | "missing_invoice" | "needs_review";
type InvoiceFilter = "all" | "has_invoice" | "no_invoice";

interface School {
  _id: string;
  name: string;
  code?: string;
}

interface AcademicSession {
  _id: string;
  name: string;
  isCurrent?: boolean;
  isActive?: boolean;
  datesConfirmed?: boolean;
  startDate?: string | null;
  endDate?: string | null;
}

interface AcademicTerm {
  _id: string;
  name: string;
  academicSessionId: string | { _id: string; name?: string };
  isCurrent?: boolean;
  isActive?: boolean;
  datesConfirmed?: boolean;
  startDate?: string | null;
  endDate?: string | null;
}

interface ClassOption {
  _id: string;
  name: string;
  level?: string;
  arm?: string;
  isActive?: boolean;
}

interface GuardianOption {
  _id: string;
  name: string;
  phone?: string;
  email?: string;
}

interface CoverageGuardian {
  id: string;
  name: string;
  phone?: string;
  email?: string;
}

interface CoverageInvoice {
  id: string;
  invoiceNumber?: string;
  feeStructureId: string;
  status: string;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  createdAt?: string;
}

interface CoverageRecord {
  studentId: string;
  admissionNumber: string;
  studentName: string;
  admissionDate: string | null;
  class: { id: string; name: string; level?: string; arm?: string } | null;
  guardians: CoverageGuardian[];
  coverageStatus: CoverageStatus;
  reviewReasons: string[];
  expectedFee: {
    id: string;
    name: string;
    category?: string;
    expectedAmount: number | null;
    eligibility: string;
  } | null;
  invoices: CoverageInvoice[];
  invoiceCount: number;
  hasInvoice: boolean;
}

interface CoverageSummary {
  activeStudents: number;
  coveredStudents: number;
  missingInvoices: number;
  needsReview: number;
  invoiceCount: number;
  parentCount: number;
  billed: number;
  paid: number;
  outstanding: number;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface ParentGroup {
  id: string;
  name: string;
  phone: string;
  children: CoverageRecord[];
}

const unwrap = <T,>(response: any, fallback: T): T => {
  const value = response?.data?.data;
  return value === undefined || value === null ? fallback : (value as T);
};

const getError = (error: any) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong.";

const money = (kobo: number | null | undefined) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((Number(kobo) || 0) / 100);

const sessionIdOf = (term: AcademicTerm) =>
  typeof term.academicSessionId === "object"
    ? term.academicSessionId?._id
    : term.academicSessionId;

const dateLabel = (value?: string | null) => {
  if (!value) return "Not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Not set"
    : date.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

const statusLabel = (status: CoverageStatus) => {
  if (status === "covered") return "Covered";
  if (status === "missing_invoice") return "Missing invoice";
  return "Needs review";
};

export default function InvoiceCoveragePage() {
  const router = useRouter();

  const [schools, setSchools] = useState<School[]>([]);
  const [schoolId, setSchoolId] = useState("");
  const [role, setRole] = useState("");
  const [sessions, setSessions] = useState<AcademicSession[]>([]);
  const [terms, setTerms] = useState<AcademicTerm[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [guardians, setGuardians] = useState<GuardianOption[]>([]);

  const [sessionId, setSessionId] = useState("");
  const [termId, setTermId] = useState("");
  const [classId, setClassId] = useState("");
  const [guardianId, setGuardianId] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [coverageStatus, setCoverageStatus] = useState("all");
  const [invoiceFilter, setInvoiceFilter] = useState<InvoiceFilter>("all");

  const [records, setRecords] = useState<CoverageRecord[]>([]);
  const [summary, setSummary] = useState<CoverageSummary | null>(null);
  const [pagination, setPagination] = useState<Pagination>({
    total: 0,
    page: 1,
    limit: PAGE_SIZE,
    pages: 0,
  });
  const [calendarConfirmed, setCalendarConfirmed] = useState(false);
  const [selectedSessionName, setSelectedSessionName] = useState("");
  const [selectedTermName, setSelectedTermName] = useState("");

  const [initialLoading, setInitialLoading] = useState(true);
  const [referenceLoading, setReferenceLoading] = useState(false);
  const [coverageLoading, setCoverageLoading] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState("");

  const selectedSchool = useMemo(
    () => schools.find((school) => school._id === schoolId) || null,
    [schools, schoolId],
  );

  const availableTerms = useMemo(
    () => terms.filter((term) => sessionIdOf(term) === sessionId),
    [terms, sessionId],
  );

  const schoolConfig = useCallback(
    () => ({ headers: { "x-school-id": schoolId } }),
    [schoolId],
  );

  // Load the authenticated user and restore the previously selected school.
  useEffect(() => {
    let active = true;

    const initialize = async () => {
      try {
        const [userResponse, schoolResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/schools/my-schools"),
        ]);

        if (!active) return;

        const currentRole = userResponse.data?.data?.role || "";
        const schoolList = unwrap<School[]>(schoolResponse, []);
        setRole(currentRole);
        setSchools(schoolList);

        if (!["super_admin", "school_admin", "bursar"].includes(currentRole)) {
          router.replace("/dashboard");
          return;
        }

        if (!schoolList.length) {
          setError("No school is available for this account.");
          setInitialLoading(false);
          return;
        }

        const savedId =
          typeof window !== "undefined"
            ? window.localStorage.getItem(SCHOOL_STORAGE_KEY)
            : null;
        const selected = schoolList.find((school) => school._id === savedId);
        setSchoolId(selected?._id || schoolList[0]._id);
      } catch (loadError) {
        if (!active) return;
        setError(getError(loadError));
        setInitialLoading(false);
        if ((loadError as any)?.response?.status === 401) {
          router.replace("/login");
        }
      }
    };

    void initialize();
    return () => {
      active = false;
    };
  }, [router]);

  // Persist the selected school using the same key as the Academic Management page.
  useEffect(() => {
    if (schoolId && typeof window !== "undefined") {
      window.localStorage.setItem(SCHOOL_STORAGE_KEY, schoolId);
    }
  }, [schoolId]);

  // Load all filter reference data for the selected school.
  useEffect(() => {
    if (!schoolId) return;
    let active = true;

    const loadReferenceData = async () => {
      setReferenceLoading(true);
      setError("");
      setRecords([]);
      setSummary(null);
      setSessionId("");
      setTermId("");

      try {
        const config = schoolConfig();
        const [sessionResponse, termResponse, classResponse, guardianResponse] =
          await Promise.all([
            api.get("/academic/sessions", config),
            api.get("/academic/terms", config),
            api.get("/management/classes", config),
            api.get("/management/guardians", config),
          ]);

        if (!active) return;

        const sessionData = unwrap<AcademicSession[]>(sessionResponse, []).filter(
          (session) => session.isActive !== false,
        );
        const termData = unwrap<AcademicTerm[]>(termResponse, []).filter(
          (term) => term.isActive !== false,
        );
        const classData = unwrap<ClassOption[]>(classResponse, []).filter(
          (schoolClass) => schoolClass.isActive !== false,
        );
        const guardianData = unwrap<GuardianOption[]>(guardianResponse, []);

        setSessions(sessionData);
        setTerms(termData);
        setClasses(classData);
        setGuardians(guardianData);

        const preferredSession =
          sessionData.find((session) => session.isCurrent) || sessionData[0];
        if (!preferredSession) {
          setError("No active academic session is available.");
          setInitialLoading(false);
          return;
        }

        const sessionTerms = termData.filter(
          (term) => sessionIdOf(term) === preferredSession._id,
        );
        const preferredTerm =
          sessionTerms.find((term) => term.isCurrent) || sessionTerms[0];

        setSessionId(preferredSession._id);
        if (preferredTerm) {
          setTermId(preferredTerm._id);
        } else {
          setError("No active term is configured for the selected session.");
        }
      } catch (loadError) {
        if (!active) return;
        setError(getError(loadError));
      } finally {
        if (active) {
          setReferenceLoading(false);
          setInitialLoading(false);
        }
      }
    };

    void loadReferenceData();
    return () => {
      active = false;
    };
  }, [schoolId, schoolConfig]);

  // Debounce free-text search so typing does not issue a request per keystroke.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  // Read coverage from the database-backed endpoint; no records are modified.
  useEffect(() => {
    if (!schoolId || !sessionId || !termId) return;
    let active = true;

    const loadCoverage = async () => {
      setCoverageLoading(true);
      setError("");

      try {
        const params: Record<string, string | number> = {
          academicSessionId: sessionId,
          academicTermId: termId,
          page: pagination.page,
          limit: PAGE_SIZE,
          coverageStatus,
          invoiceFilter,
        };
        if (classId) params.classId = classId;
        if (guardianId) params.guardianId = guardianId;
        if (search) params.search = search;

        const response = await api.get("/finance/invoice-coverage", {
          ...schoolConfig(),
          params,
        });

        if (!active) return;
        const payload = response?.data || {};
        setRecords(Array.isArray(payload.data) ? payload.data : []);
        setSummary(payload.summary || null);
        setPagination((current) => ({
          ...current,
          ...(payload.pagination || {}),
          page: Number(payload.pagination?.page || current.page),
        }));
        setCalendarConfirmed(payload.calendarConfirmed === true);
        setSelectedSessionName(payload.session?.name || "");
        setSelectedTermName(payload.term?.name || "");
      } catch (loadError) {
        if (!active) return;
        setRecords([]);
        setSummary(null);
        setError(getError(loadError));
      } finally {
        if (active) setCoverageLoading(false);
      }
    };

    void loadCoverage();
    return () => {
      active = false;
    };
  }, [
    schoolId,
    sessionId,
    termId,
    classId,
    guardianId,
    search,
    coverageStatus,
    invoiceFilter,
    pagination.page,
    refreshKey,
    schoolConfig,
  ]);

  const parentGroups = useMemo<ParentGroup[]>(() => {
    const groups = new Map<string, ParentGroup>();

    for (const record of records) {
      const linkedParents = record.guardians.length
        ? record.guardians
        : [{ id: "__unlinked__", name: "No linked parent", phone: "" }];

      for (const parent of linkedParents) {
        const existing = groups.get(parent.id);
        if (existing) {
          existing.children.push(record);
        } else {
          groups.set(parent.id, {
            id: parent.id,
            name: parent.name || "Unknown parent",
            phone: parent.phone || "",
            children: [record],
          });
        }
      }
    }

    return Array.from(groups.values()).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [records]);

  const onSessionChange = (nextSessionId: string) => {
    const nextTerms = terms.filter(
      (term) => sessionIdOf(term) === nextSessionId,
    );
    const nextTerm =
      nextTerms.find((term) => term.isCurrent) || nextTerms[0];
    setSessionId(nextSessionId);
    setTermId(nextTerm?._id || "");
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const resetFilters = () => {
    setClassId("");
    setGuardianId("");
    setSearchInput("");
    setSearch("");
    setCoverageStatus("all");
    setInvoiceFilter("all");
    setPagination((current) => ({ ...current, page: 1 }));
  };

  const changePage = (nextPage: number) => {
    setPagination((current) => ({
      ...current,
      page: Math.max(1, Math.min(nextPage, Math.max(1, current.pages))),
    }));
  };

  const refresh = () => {
    setRefreshKey((current) => current + 1);
  };

  if (initialLoading || referenceLoading) {
    return (
      <main className={styles.page}>
        <div className={styles.loadingState}>
          <Loader2 className={styles.spin} size={24} />
          <span>Loading invoice coverage…</span>
        </div>
      </main>
    );
  }

  if (role && !["super_admin", "school_admin", "bursar"].includes(role)) {
    return null;
  }

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <div className={styles.breadcrumbs}>
          <Link href="/dashboard/finance" className={styles.backLink}>
            <ArrowLeft size={16} /> Finance
          </Link>
          <span>/</span>
          <span>Invoice Coverage</span>
        </div>

        <header className={styles.header}>
          <div>
            <div className={styles.eyebrow}>FINANCE CONTROL</div>
            <h1>Invoice Coverage</h1>
            <p>
              Track every active student against the applicable fee structure and
              identify missing or questionable invoices.
            </p>
          </div>
          <div className={styles.headerActions}>
            {schools.length > 1 && (
              <label className={styles.schoolSelectWrap}>
                <span>School</span>
                <select
                  value={schoolId}
                  onChange={(event) => setSchoolId(event.target.value)}
                >
                  {schools.map((school) => (
                    <option key={school._id} value={school._id}>
                      {school.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className={styles.refreshButton}
              onClick={refresh}
              disabled={coverageLoading || referenceLoading}
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className={styles.errorBanner} role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {!calendarConfirmed && sessionId && termId && (
          <div className={styles.warningBanner}>
            <ShieldAlert size={19} />
            <div>
              <strong>Academic dates are not confirmed</strong>
              <span>
                Coverage is being displayed for investigation. Confirm the
                selected session and term dates before relying on fee eligibility
                or generating invoices.
              </span>
            </div>
          </div>
        )}

        <section className={styles.selectionPanel} aria-label="Coverage period">
          <div className={styles.sectionHeading}>
            <div className={styles.sectionIcon}>
              <CalendarDays size={18} />
            </div>
            <div>
              <h2>Academic period</h2>
              <p>{selectedSchool?.name || "Selected school"}</p>
            </div>
          </div>
          <div className={styles.periodFields}>
            <label className={styles.field}>
              <span>Academic session</span>
              <select
                value={sessionId}
                onChange={(event) => onSessionChange(event.target.value)}
              >
                {sessions.map((session) => (
                  <option key={session._id} value={session._id}>
                    {session.name}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Term</span>
              <select
                value={termId}
                onChange={(event) => {
                  setTermId(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
                disabled={!availableTerms.length}
              >
                {availableTerms.map((term) => (
                  <option key={term._id} value={term._id}>
                    {term.name}
                  </option>
                ))}
              </select>
            </label>
            <div className={styles.periodMeta}>
              <span>Selected period</span>
              <strong>
                {selectedSessionName ||
                  sessions.find((session) => session._id === sessionId)?.name ||
                  "—"}
                {selectedTermName ||
                  availableTerms.find((term) => term._id === termId)?.name
                    ? ` · ${selectedTermName || availableTerms.find((term) => term._id === termId)?.name}`
                    : ""}
              </strong>
            </div>
          </div>
        </section>

        <section className={styles.statsGrid} aria-label="Coverage summary">
          <article className={styles.statCard}>
            <div className={styles.statIcon}>
              <Users size={18} />
            </div>
            <span>Active students</span>
            <strong>{summary?.activeStudents ?? 0}</strong>
            <small>{summary?.parentCount ?? 0} linked parents</small>
          </article>
          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.greenIcon}`}>
              <BadgeCheck size={18} />
            </div>
            <span>Covered</span>
            <strong>{summary?.coveredStudents ?? 0}</strong>
            <small>Matching invoice found</small>
          </article>
          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.amberIcon}`}>
              <FileText size={18} />
            </div>
            <span>Missing invoices</span>
            <strong>{summary?.missingInvoices ?? 0}</strong>
            <small>Eligible but not invoiced</small>
          </article>
          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.redIcon}`}>
              <ShieldAlert size={18} />
            </div>
            <span>Needs review</span>
            <strong>{summary?.needsReview ?? 0}</strong>
            <small>Eligibility or invoice issue</small>
          </article>
          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.purpleIcon}`}>
              <CircleDollarSign size={18} />
            </div>
            <span>Billed</span>
            <strong className={styles.moneyValue}>{money(summary?.billed)}</strong>
            <small>{money(summary?.paid)} collected</small>
          </article>
          <article className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles.orangeIcon}`}>
              <CircleDollarSign size={18} />
            </div>
            <span>Outstanding</span>
            <strong className={styles.moneyValue}>
              {money(summary?.outstanding)}
            </strong>
            <small>{summary?.invoiceCount ?? 0} invoice records</small>
          </article>
        </section>

        <section className={styles.filterPanel}>
          <div className={styles.filterTitle}>
            <Filter size={17} />
            <strong>Filter coverage</strong>
            {coverageLoading && <Loader2 size={16} className={styles.spin} />}
          </div>
          <div className={styles.filtersGrid}>
            <label className={`${styles.field} ${styles.searchField}`}>
              <span>Search student or parent</span>
              <div className={styles.searchBox}>
                <Search size={17} />
                <input
                  value={searchInput}
                  onChange={(event) => {
                    setSearchInput(event.target.value);
                    setPagination((current) => ({ ...current, page: 1 }));
                  }}
                  placeholder="Name, admission number or phone"
                />
              </div>
            </label>
            <label className={styles.field}>
              <span>Class</span>
              <select
                value={classId}
                onChange={(event) => {
                  setClassId(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
              >
                <option value="">All classes</option>
                {classes.map((schoolClass) => (
                  <option key={schoolClass._id} value={schoolClass._id}>
                    {schoolClass.name}
                    {schoolClass.level ? ` · ${schoolClass.level}` : ""}
                    {schoolClass.arm ? ` ${schoolClass.arm}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Parent / guardian</span>
              <select
                value={guardianId}
                onChange={(event) => {
                  setGuardianId(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
              >
                <option value="">All parents</option>
                {guardians.map((guardian) => (
                  <option key={guardian._id} value={guardian._id}>
                    {guardian.name}
                    {guardian.phone ? ` · ${guardian.phone}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.field}>
              <span>Coverage status</span>
              <select
                value={coverageStatus}
                onChange={(event) => {
                  setCoverageStatus(event.target.value);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
              >
                <option value="all">All statuses</option>
                <option value="covered">Covered</option>
                <option value="missing_invoice">Missing invoice</option>
                <option value="needs_review">Needs review</option>
              </select>
            </label>
            <label className={styles.field}>
              <span>Invoice status</span>
              <select
                value={invoiceFilter}
                onChange={(event) => {
                  setInvoiceFilter(event.target.value as InvoiceFilter);
                  setPagination((current) => ({ ...current, page: 1 }));
                }}
              >
                <option value="all">With or without invoice</option>
                <option value="has_invoice">Has invoice</option>
                <option value="no_invoice">No invoice</option>
              </select>
            </label>
            <div className={styles.filterActions}>
              <button type="button" onClick={resetFilters}>
                Reset filters
              </button>
            </div>
          </div>
          <div className={styles.filterFootnote}>
            Summary figures reflect the current filters and the full matching
            result set, not only the visible page.
          </div>
        </section>

        <section className={styles.resultsSection}>
          <div className={styles.resultsHeader}>
            <div>
              <h2>Parents and children</h2>
              <p>
                {pagination.total} student record{pagination.total === 1 ? "" : "s"}
                {search || classId || guardianId || coverageStatus !== "all" || invoiceFilter !== "all"
                  ? " match the current filters"
                  : " in this result"}
              </p>
            </div>
            <div className={styles.resultCount}>
              Page {pagination.pages ? pagination.page : 0} of {pagination.pages}
            </div>
          </div>

          {coverageLoading && !records.length ? (
            <div className={styles.loadingState}>
              <Loader2 className={styles.spin} size={23} />
              <span>Checking student and invoice records…</span>
            </div>
          ) : !records.length ? (
            <div className={styles.emptyState}>
              <Users size={28} />
              <strong>No student records found</strong>
              <span>
                Change the filters or check that active students and the selected
                academic period are configured.
              </span>
            </div>
          ) : (
            <div className={styles.parentGroups}>
              {parentGroups.map((group) => (
                <article className={styles.parentGroup} key={group.id}>
                  <div className={styles.parentHeader}>
                    <div className={styles.parentAvatar}>
                      <Users size={18} />
                    </div>
                    <div className={styles.parentIdentity}>
                      <strong>{group.name}</strong>
                      <span>{group.phone || "No phone number recorded"}</span>
                    </div>
                    <div className={styles.childCount}>
                      {group.children.length} child
                      {group.children.length === 1 ? "" : "ren"}
                    </div>
                  </div>

                  <div className={styles.childrenList}>
                    {group.children.map((record) => (
                      <div className={styles.studentCard} key={record.studentId}>
                        <div className={styles.studentTop}>
                          <div className={styles.studentIdentity}>
                            <strong>{record.studentName}</strong>
                            <span>
                              {record.admissionNumber} · {record.class?.name || "Class not assigned"}
                              {record.class?.arm ? ` ${record.class.arm}` : ""}
                            </span>
                          </div>
                          <span
                            className={`${styles.statusPill} ${
                              record.coverageStatus === "covered"
                                ? styles.covered
                                : record.coverageStatus === "missing_invoice"
                                  ? styles.missing
                                  : styles.review
                            }`}
                          >
                            {statusLabel(record.coverageStatus)}
                          </span>
                        </div>

                        <div className={styles.studentMeta}>
                          <span>
                            Admission date: <strong>{dateLabel(record.admissionDate)}</strong>
                          </span>
                          <span>
                            Expected fee: <strong>{record.expectedFee ? money(record.expectedFee.expectedAmount) : "Not established"}</strong>
                          </span>
                          <span>
                            Invoice records: <strong>{record.invoiceCount}</strong>
                          </span>
                        </div>

                        {record.expectedFee && (
                          <div className={styles.expectedFee}>
                            <span>Applicable fee structure</span>
                            <strong>{record.expectedFee.name}</strong>
                            <small>{record.expectedFee.eligibility.replaceAll("_", " ")}</small>
                          </div>
                        )}

                        {record.reviewReasons.length > 0 && (
                          <div className={styles.reviewReasons}>
                            <strong><AlertCircle size={15} /> Review required</strong>
                            {record.reviewReasons.map((reason, index) => (
                              <span key={`${record.studentId}-reason-${index}`}>{reason}</span>
                            ))}
                          </div>
                        )}

                        {record.invoices.length > 0 ? (
                          <div className={styles.invoiceTableWrap}>
                            <table className={styles.invoiceTable}>
                              <thead>
                                <tr>
                                  <th>Invoice</th>
                                  <th>Status</th>
                                  <th>Billed</th>
                                  <th>Paid</th>
                                  <th>Balance</th>
                                </tr>
                              </thead>
                              <tbody>
                                {record.invoices.map((invoice) => (
                                  <tr key={invoice.id}>
                                    <td data-label="Invoice">{invoice.invoiceNumber || "—"}</td>
                                    <td data-label="Status">
                                      <span className={styles.invoiceStatus}>{invoice.status.replaceAll("_", " ")}</span>
                                    </td>
                                    <td data-label="Billed">{money(invoice.totalAmount)}</td>
                                    <td data-label="Paid">{money(invoice.amountPaid)}</td>
                                    <td data-label="Balance" className={invoice.balance > 0 ? styles.balanceDue : styles.balanceClear}>
                                      {money(invoice.balance)}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className={styles.noInvoice}>
                            <FileText size={16} /> No invoice record for this student in the selected period.
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className={styles.pagination}>
            <span>
              Showing {pagination.total ? (pagination.page - 1) * pagination.limit + 1 : 0}
              –{Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
            </span>
            <div>
              <button
                type="button"
                onClick={() => changePage(pagination.page - 1)}
                disabled={pagination.page <= 1 || coverageLoading}
                aria-label="Previous page"
              >
                <ChevronLeft size={17} /> Previous
              </button>
              <button
                type="button"
                onClick={() => changePage(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages || coverageLoading}
                aria-label="Next page"
              >
                Next <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>

        <footer className={styles.footer}>
          <span>Great Achievers School Management Platform</span>
          <span>{selectedSchool?.code || ""}</span>
        </footer>
      </div>
    </main>
  );
}
