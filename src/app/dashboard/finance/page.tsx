"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  Banknote,
  BookOpen,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  X,
  FileBarChart,
} from "lucide-react";

import api from "@/lib/api";

import styles from "./finance.module.css";
import PaymentReceipt from "./PaymentReceipt";

interface School {
  _id: string;
  name: string;
  code: string;
}

interface StudentRef {
  _id: string;
  firstName: string;
  lastName: string;
  admissionNumber: string;
}

interface ClassRef {
  _id: string;
  name: string;
  level: string;
  arm: string;
}

interface FeeStructure {
  _id: string;
  name: string;
  level: string;
  academicSession: string;
  term: string;

  items: { title: string; amount: number; required: boolean }[];

  allowInstallments: boolean;
  isActive: boolean;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  studentId: StudentRef | string;

  classId: ClassRef | string;
  feeStructureId?: { _id: string; name: string } | string;

  academicSession: string;
  term: string;
  items: { title: string; amount: number; required: boolean }[];

  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  amountPaid: number;

  balance: number;
  dueDate?: string;
  status: string;
  allowInstallments: boolean;

  createdAt: string;
  notes?: string;
}

interface Payment {
  _id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;

  channel?: string;
  paidAt?: string;
  createdAt: string;
  gateway?: "paystack" | "manual";
  paymentMethod?: "cash" | "bank_transfer" | "pos" | "cheque" | "other";
  receiptNumber?: string;
  notes?: string;
  initiatedBy?: { name: string; email: string } | string;
}

type Tab = "invoices" | "fees";

const ADMIN = ["super_admin", "school_admin"];

const money = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((Number(kobo) || 0) / 100);

const getError = (error: any) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  "Something went wrong. Please try again.";

const unwrap = <T,>(response: any, fallback: T): T => {
  const value = response?.data?.data;

  return (value === undefined || value === null ? fallback : value) as T;
};

const studentLabel = (value: Invoice["studentId"]) =>
  typeof value === "object" && value
    ? `${value.firstName} ${value.lastName} (${value.admissionNumber})`
    : "Student record";

const classLabel = (value: Invoice["classId"]) =>
  typeof value === "object" && value
    ? `${value.name} — ${value.level} ${value.arm}`
    : "Class";

export default function FinancePage() {
  const router = useRouter();

  const [schools, setSchools] = useState<School[]>([]);

  const [schoolId, setSchoolId] = useState("");

  const [role, setRole] = useState("");

  const [tab, setTab] = useState<Tab>("invoices");

  const [invoices, setInvoices] = useState<Invoice[]>([]);

  const [fees, setFees] = useState<FeeStructure[]>([]);

  const [classes, setClasses] = useState<ClassRef[]>([]);

  const [students, setStudents] = useState<StudentRef[]>([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");

  const [notice, setNotice] = useState("");

  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("all");

  const [showFeeForm, setShowFeeForm] = useState(false);

  const [showInvoiceForm, setShowInvoiceForm] = useState(false);

  const [selected, setSelected] = useState<Invoice | null>(null);

  const [payments, setPayments] = useState<Payment[]>([]);

  const [detailLoading, setDetailLoading] = useState(false);

  const [paymentEmail, setPaymentEmail] = useState("");

  const [paymentAmount, setPaymentAmount] = useState("");

  const [paying, setPaying] = useState(false);
  const [recordingManual, setRecordingManual] = useState(false);
  const [manualAmount, setManualAmount] = useState("");
  const [manualMethod, setManualMethod] = useState<
    "cash" | "bank_transfer" | "pos" | "cheque" | "other"
  >("cash");
  const [manualReceipt, setManualReceipt] = useState("");
  const [manualPaidAt, setManualPaidAt] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [manualNotes, setManualNotes] = useState("");

  const [feeForm, setFeeForm] = useState({
    name: "",
    level: "",
    academicSession: "",
    term: "First Term",

    allowInstallments: false,

    items: [{ title: "Tuition Fee", amount: "", required: true }],
  });

  const [invoiceForm, setInvoiceForm] = useState({
    feeStructureId: "",
    target: "class",
    classId: "",
    studentId: "",

    dueDate: "",
    notes: "",
  });

  const config = useCallback(
    () => ({ headers: { "x-school-id": schoolId } }),
    [schoolId],
  );

  const isAdmin = ADMIN.includes(role);

  const selectedSchool = schools.find((s) => s._id === schoolId);

  const loadData = useCallback(async () => {
    if (!schoolId) return;

    setRefreshing(true);

    setError("");

    try {
      const [invoiceRes, feeRes, classRes, studentRes] = await Promise.all([
        api.get("/finance/invoices", { ...config(), params: { limit: 100 } }),

        api.get("/management/fee-structures", config()),

        api.get("/management/classes", config()),

        api.get("/management/students", {
          ...config(),
          params: { limit: 100 },
        }),
      ]);

      const invoiceData = invoiceRes.data?.data;

      setInvoices(
        Array.isArray(invoiceData)
          ? invoiceData
          : Array.isArray(invoiceData?.invoices)
            ? invoiceData.invoices
            : [],
      );

      const feeData = unwrap<any>(feeRes, []);

      setFees(
        Array.isArray(feeData)
          ? feeData
          : feeData?.feeStructures || feeData?.items || [],
      );

      const classData = unwrap<any>(classRes, []);

      setClasses(
        Array.isArray(classData) ? classData : classData?.classes || [],
      );

      const studentData = unwrap<any>(studentRes, []);

      setStudents(
        Array.isArray(studentData) ? studentData : studentData?.students || [],
      );

      setInvoiceForm((current) => ({
        ...current,

        feeStructureId: fees.some((f) => f._id === current.feeStructureId)
          ? current.feeStructureId
          : (Array.isArray(feeData)
              ? feeData[0]?._id
              : feeData?.feeStructures?.[0]?._id) || "",

        classId:
          current.classId ||
          (Array.isArray(classData)
            ? classData[0]?._id
            : classData?.classes?.[0]?._id) ||
          "",

        studentId:
          current.studentId ||
          (Array.isArray(studentData)
            ? studentData[0]?._id
            : studentData?.students?.[0]?._id) ||
          "",
      }));
    } catch (err) {
      setError(getError(err));
    } finally {
      setRefreshing(false);

      setLoading(false);
    }
  }, [schoolId, config]); // form defaults are derived from the fetched records

  useEffect(() => {
    (async () => {
      try {
        const [userRes, schoolRes] = await Promise.all([
          api.get("/auth/me"),
          api.get("/schools/my-schools"),
        ]);

        const currentRole = userRes.data?.data?.role || "";

        const list = schoolRes.data?.data || [];

        setRole(currentRole);

        setSchools(list);

        if (
          !["super_admin", "school_admin", "bursar", "teacher"].includes(
            currentRole,
          )
        ) {
          router.replace("/dashboard");

          return;
        }

        if (list.length) setSchoolId(list[0]._id);
        else setLoading(false);
      } catch (err) {
        setError(getError(err));

        setLoading(false);

        if ((err as any)?.response?.status === 401) router.replace("/login");
      }
    })();
  }, [router]);

  useEffect(() => {
    if (schoolId) loadData();
  }, [schoolId, loadData]);

  const visibleInvoices = useMemo(() => {
    const q = search.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const matchesStatus = status === "all" || invoice.status === status;

      const student = studentLabel(invoice.studentId).toLowerCase();

      const matchesSearch =
        !q ||
        invoice.invoiceNumber.toLowerCase().includes(q) ||
        student.includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [invoices, search, status]);

  const totals = useMemo(
    () =>
      invoices.reduce(
        (acc, invoice) => {
          if (invoice.status !== "cancelled") {
            acc.billed += invoice.totalAmount || 0;

            acc.paid += invoice.amountPaid || 0;

            acc.outstanding += invoice.balance || 0;
          }

          return acc;
        },
        { billed: 0, paid: 0, outstanding: 0 },
      ),
    [invoices],
  );

  const createFee = async (event: FormEvent) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const items = feeForm.items.map((item) => ({
        title: item.title.trim(),

        amount: Math.round(Number(item.amount) * 100),

        required: item.required,
      }));

      if (
        items.some(
          (item) =>
            !item.title ||
            !Number.isSafeInteger(item.amount) ||
            item.amount < 0,
        )
      ) {
        throw new Error("Enter a valid title and amount for every fee item.");
      }

      await api.post(
        "/management/fee-structures",
        {
          name: feeForm.name,
          level: feeForm.level,
          academicSession: feeForm.academicSession,

          term: feeForm.term,
          allowInstallments: feeForm.allowInstallments,
          items,
        },
        config(),
      );

      setNotice("Fee structure created successfully.");

      setShowFeeForm(false);

      setFeeForm({
        name: "",
        level: "",
        academicSession: "",
        term: "First Term",
        allowInstallments: false,
        items: [{ title: "Tuition Fee", amount: "", required: true }],
      });

      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const generateInvoices = async (event: FormEvent) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload: Record<string, string> = {
        feeStructureId: invoiceForm.feeStructureId,

        ...(invoiceForm.target === "class"
          ? { classId: invoiceForm.classId }
          : { studentId: invoiceForm.studentId }),
      };

      if (invoiceForm.dueDate) payload.dueDate = invoiceForm.dueDate;

      if (invoiceForm.notes.trim()) payload.notes = invoiceForm.notes.trim();

      const response = await api.post(
        "/finance/invoices/generate",
        payload,
        config(),
      );

      const data = response.data?.data;

      setNotice(
        `${response.data?.message || "Invoice generation completed."} ${data?.skipped ? `${data.skipped} existing invoice(s) skipped.` : ""}`,
      );

      setShowInvoiceForm(false);

      await loadData();
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const openInvoice = async (invoice: Invoice) => {
    setSelected(invoice);
    setPayments([]);
    setPaymentAmount("");
    setPaymentEmail("");
    setManualAmount("");
    setManualMethod("cash");
    setManualReceipt("");
    setManualPaidAt(new Date().toISOString().slice(0, 10));
    setManualNotes("");

    setDetailLoading(true);

    try {
      const canViewPayments = [
        "super_admin",
        "school_admin",
        "bursar",
      ].includes(role);

      const [detailRes, paymentRes] = await Promise.all([
        api.get(`/finance/invoices/${invoice._id}`, config()),

        canViewPayments
          ? api.get(`/payments/invoice/${invoice._id}`, config())
          : Promise.resolve({ data: { payments: [] } }),
      ]);

      const full = detailRes.data?.data || invoice;

      setSelected(full);

      setPayments(paymentRes.data?.payments || []);
    } catch (err) {
      setError(getError(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const startPayment = async (event: FormEvent) => {
    event.preventDefault();

    if (!selected) return;

    const naira = Number(paymentAmount);

    if (!paymentEmail.trim() || !Number.isFinite(naira) || naira <= 0) {
      setError("Enter a valid payer email and payment amount.");

      return;
    }

    setPaying(true);
    setError("");

    try {
      sessionStorage.setItem("ga_payment_school_id", schoolId);

      const response = await api.post(
        "/payments/initialize",
        {
          invoiceId: selected._id,
          email: paymentEmail.trim(),
          amount: Math.round(naira * 100),
        },
        config(),
      );

      const url = response.data?.checkout?.authorizationUrl;

      if (!url) throw new Error("Paystack did not return a checkout URL.");

      window.location.assign(url);
    } catch (err) {
      setError(getError(err));
      setPaying(false);
    }
  };

  const recordManualPayment = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;

    const naira = Number(manualAmount);
    if (!Number.isFinite(naira) || naira <= 0) {
      setError("Enter a valid manual payment amount.");
      return;
    }
    if (Math.round(naira * 100) > selected.balance) {
      setError("Payment amount cannot exceed the outstanding balance.");
      return;
    }
    if (!manualPaidAt) {
      setError("Select the date the payment was received.");
      return;
    }

    setRecordingManual(true);
    setError("");
    setNotice("");
    try {
      const response = await api.post(
        "/payments/manual",
        {
          invoiceId: selected._id,
          amount: Math.round(naira * 100),
          paymentMethod: manualMethod,
          ...(manualReceipt.trim()
            ? { receiptNumber: manualReceipt.trim() }
            : {}),
          paidAt: manualPaidAt,
          ...(manualNotes.trim() ? { notes: manualNotes.trim() } : {}),
        },
        config(),
      );

      setNotice(
        response.data?.message || "Manual payment recorded successfully.",
      );
      setManualAmount("");
      setManualReceipt("");
      setManualNotes("");
      await loadData();
      await openInvoice(selected);
    } catch (err) {
      setError(getError(err));
    } finally {
      setRecordingManual(false);
    }
  };

  if (loading)
    return (
      <main className={styles.loading}>
        <Loader2 className={styles.spinner} /> Loading finance management...
      </main>
    );

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <CircleDollarSign size={22} />
          </div>
          <div>
            <strong>Great Achievers</strong>
            <span>Finance Management</span>
          </div>
        </div>

        <button
          className={styles.backButton}
          onClick={() => router.push("/dashboard")}
        >
          <ArrowLeft size={16} /> Dashboard
        </button>
      </header>

      <div className={styles.content}>
        <section className={styles.heading}>
          <div>
            <span className={styles.eyebrow}>SCHOOL ACCOUNTS</span>
            <h1>Finance management</h1>
            <p>
              Configure school fees, generate invoices and track collections.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link
              href="/dashboard/finance/reports"
              className={styles.secondaryButton}
            >
              <FileBarChart size={17} />
              Finance Reports
            </Link>

            <button
              className={styles.refreshButton}
              onClick={loadData}
              disabled={refreshing || !schoolId}
            >
              <RefreshCw size={16} className={refreshing ? styles.spin : ""} />{" "}
              Refresh
            </button>
          </div>
        </section>

        <section className={styles.schoolPanel}>
          <div className={styles.schoolIcon}>
            <BookOpen size={20} />
          </div>

          <div className={styles.schoolInfo}>
            <span>Managing school</span>
            <strong>{selectedSchool?.name || "No school selected"}</strong>
          </div>

          <select
            value={schoolId}
            onChange={(e) => {
              setSchoolId(e.target.value);
              setSelected(null);
              setError("");
              setNotice("");
            }}
            aria-label="Select school"
          >
            {schools.map((school) => (
              <option key={school._id} value={school._id}>
                {school.name}
              </option>
            ))}
          </select>
        </section>

        {error && (
          <div className={styles.alertError}>
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {notice && (
          <div className={styles.alertSuccess}>
            <span>{notice}</span>
            <button onClick={() => setNotice("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {!schoolId ? (
          <section className={styles.empty}>
            No school is assigned to this account.
          </section>
        ) : (
          <>
            <section className={styles.stats}>
              <article>
                <span>Total billed</span>
                <strong>{money(totals.billed)}</strong>
                <small>{invoices.length} invoice(s)</small>
              </article>

              <article>
                <span>Total collected</span>
                <strong>{money(totals.paid)}</strong>
                <small>Confirmed payments</small>
              </article>

              <article>
                <span>Outstanding</span>
                <strong>{money(totals.outstanding)}</strong>
                <small>Unpaid balances</small>
              </article>

              <article>
                <span>Fee structures</span>
                <strong>{fees.length}</strong>
                <small>Configured for this school</small>
              </article>
            </section>

            <nav className={styles.tabs}>
              <button
                className={tab === "invoices" ? styles.activeTab : ""}
                onClick={() => setTab("invoices")}
              >
                <FileText size={17} /> Invoices
              </button>

              <button
                className={tab === "fees" ? styles.activeTab : ""}
                onClick={() => setTab("fees")}
              >
                <Banknote size={17} /> Fee structures
              </button>
            </nav>

            {tab === "invoices" ? (
              <>
                <div className={styles.toolbar}>
                  <div>
                    <h2>Student invoices</h2>
                    <p>
                      {visibleInvoices.length} of {invoices.length} invoice(s)
                    </p>
                  </div>

                  {isAdmin && (
                    <button
                      className={styles.primaryButton}
                      onClick={() => {
                        setError("");
                        setShowInvoiceForm(true);
                      }}
                    >
                      <Plus size={17} /> Generate invoices
                    </button>
                  )}
                </div>

                <div className={styles.filters}>
                  <div className={styles.search}>
                    <Search size={17} />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search invoice or student..."
                    />
                  </div>

                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    aria-label="Filter invoice status"
                  >
                    <option value="all">All statuses</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="partially_paid">Partially paid</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <section className={styles.tablePanel}>
                  <div className={styles.tableScroll}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Invoice</th>
                          <th>Student</th>
                          <th>Class</th>
                          <th>Total</th>
                          <th>Paid</th>
                          <th>Balance</th>
                          <th>Status</th>
                          <th></th>
                        </tr>
                      </thead>

                      <tbody>
                        {visibleInvoices.map((invoice) => (
                          <tr key={invoice._id}>
                            <td>
                              <strong>{invoice.invoiceNumber}</strong>
                              <small>
                                {invoice.academicSession} · {invoice.term}
                              </small>
                            </td>

                            <td>{studentLabel(invoice.studentId)}</td>
                            <td>{classLabel(invoice.classId)}</td>

                            <td>{money(invoice.totalAmount)}</td>
                            <td>{money(invoice.amountPaid)}</td>
                            <td
                              className={
                                invoice.balance > 0 ? styles.balance : ""
                              }
                            >
                              {money(invoice.balance)}
                            </td>

                            <td>
                              <span
                                className={`${styles.status} ${styles[invoice.status] || ""}`}
                              >
                                {invoice.status.replaceAll("_", " ")}
                              </span>
                            </td>

                            <td>
                              <button
                                className={styles.viewButton}
                                onClick={() => openInvoice(invoice)}
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        ))}

                        {!visibleInvoices.length && (
                          <tr>
                            <td colSpan={8} className={styles.empty}>
                              No invoices found for this school or filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            ) : (
              <>
                <div className={styles.toolbar}>
                  <div>
                    <h2>Fee structures</h2>
                    <p>Fee schedules available for invoice generation.</p>
                  </div>
                  {isAdmin && (
                    <button
                      className={styles.primaryButton}
                      onClick={() => setShowFeeForm(true)}
                    >
                      <Plus size={17} /> Create fee structure
                    </button>
                  )}
                </div>

                <div className={styles.feeGrid}>
                  {fees.map((fee) => (
                    <article className={styles.feeCard} key={fee._id}>
                      <div className={styles.feeCardTop}>
                        <span className={styles.feeIcon}>
                          <Banknote size={20} />
                        </span>
                        <span
                          className={
                            fee.isActive
                              ? styles.activePill
                              : styles.inactivePill
                          }
                        >
                          {fee.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <h3>{fee.name}</h3>
                      <p>
                        {fee.level} · {fee.academicSession} · {fee.term}
                      </p>

                      <div className={styles.feeItems}>
                        {fee.items?.map((item, i) => (
                          <div key={`${item.title}-${i}`}>
                            <span>
                              {item.title}
                              {item.required ? "" : " (optional)"}
                            </span>
                            <strong>{money(item.amount)}</strong>
                          </div>
                        ))}
                      </div>

                      <div className={styles.feeTotal}>
                        <span>Total fee</span>
                        <strong>
                          {money(
                            fee.items?.reduce(
                              (sum, item) => sum + item.amount,
                              0,
                            ) || 0,
                          )}
                        </strong>
                      </div>

                      <small>
                        {fee.allowInstallments
                          ? "Installment payments allowed"
                          : "Full payment required"}
                      </small>
                    </article>
                  ))}

                  {!fees.length && (
                    <div className={styles.empty}>
                      No fee structures created yet.
                    </div>
                  )}
                </div>
              </>
            )}
          </>
        )}

        <footer className={styles.footer}>
          <span>Great Achievers School Management Platform</span>
          <span>{selectedSchool?.code || ""}</span>
        </footer>
      </div>

      {showFeeForm && (
        <div
          className={styles.overlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) setShowFeeForm(false);
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>NEW FEE SCHEDULE</span>
                <h2>Create fee structure</h2>
              </div>
              <button
                className={styles.close}
                onClick={() => setShowFeeForm(false)}
              >
                <X />
              </button>
            </div>

            <form className={styles.form} onSubmit={createFee}>
              <label>
                Fee structure name
                <input
                  required
                  value={feeForm.name}
                  onChange={(e) =>
                    setFeeForm({ ...feeForm, name: e.target.value })
                  }
                  placeholder="e.g. JSS 1 First Term Fees"
                />
              </label>

              <div className={styles.formRow}>
                <label>
                  Class level
                  <input
                    required
                    value={feeForm.level}
                    onChange={(e) =>
                      setFeeForm({ ...feeForm, level: e.target.value })
                    }
                    placeholder="e.g. JSS 1"
                  />
                </label>
                <label>
                  Academic session
                  <input
                    required
                    value={feeForm.academicSession}
                    onChange={(e) =>
                      setFeeForm({
                        ...feeForm,
                        academicSession: e.target.value,
                      })
                    }
                    placeholder="e.g. 2026/2027"
                  />
                </label>
              </div>

              <label>
                Term
                <select
                  value={feeForm.term}
                  onChange={(e) =>
                    setFeeForm({ ...feeForm, term: e.target.value })
                  }
                >
                  <option>First Term</option>
                  <option>Second Term</option>
                  <option>Third Term</option>
                </select>
              </label>

              <div className={styles.sectionLabel}>Fee items</div>

              {feeForm.items.map((item, index) => (
                <div className={styles.feeItemForm} key={index}>
                  <label>
                    Item title
                    <input
                      required
                      value={item.title}
                      onChange={(e) =>
                        setFeeForm((f) => ({
                          ...f,
                          items: f.items.map((x, i) =>
                            i === index ? { ...x, title: e.target.value } : x,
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
                      onChange={(e) =>
                        setFeeForm((f) => ({
                          ...f,
                          items: f.items.map((x, i) =>
                            i === index ? { ...x, amount: e.target.value } : x,
                          ),
                        }))
                      }
                    />
                  </label>

                  <label className={styles.checkLabel}>
                    <input
                      type="checkbox"
                      checked={item.required}
                      onChange={(e) =>
                        setFeeForm((f) => ({
                          ...f,
                          items: f.items.map((x, i) =>
                            i === index
                              ? { ...x, required: e.target.checked }
                              : x,
                          ),
                        }))
                      }
                    />{" "}
                    Required
                  </label>

                  {feeForm.items.length > 1 && (
                    <button
                      type="button"
                      className={styles.removeItem}
                      onClick={() =>
                        setFeeForm((f) => ({
                          ...f,
                          items: f.items.filter((_, i) => i !== index),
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
                  setFeeForm((f) => ({
                    ...f,
                    items: [
                      ...f.items,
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
                  checked={feeForm.allowInstallments}
                  onChange={(e) =>
                    setFeeForm({
                      ...feeForm,
                      allowInstallments: e.target.checked,
                    })
                  }
                />{" "}
                Allow installment payments
              </label>

              <button
                className={styles.primaryButton}
                disabled={saving || !isAdmin}
              >
                {saving ? "Saving..." : "Save fee structure"}
              </button>
            </form>
          </section>
        </div>
      )}

      {showInvoiceForm && (
        <div
          className={styles.overlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving)
              setShowInvoiceForm(false);
          }}
        >
          <section className={styles.modal}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>BILLING</span>
                <h2>Generate student invoices</h2>
                <p>Choose a fee schedule and either a class or one student.</p>
              </div>
              <button
                className={styles.close}
                onClick={() => setShowInvoiceForm(false)}
              >
                <X />
              </button>
            </div>

            <form className={styles.form} onSubmit={generateInvoices}>
              <label>
                Fee structure
                <select
                  required
                  value={invoiceForm.feeStructureId}
                  onChange={(e) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      feeStructureId: e.target.value,
                    })
                  }
                >
                  <option value="">Select fee structure</option>
                  {fees
                    .filter((f) => f.isActive)
                    .map((f) => (
                      <option key={f._id} value={f._id}>
                        {f.name} — {f.level} / {f.term}
                      </option>
                    ))}
                </select>
              </label>

              <label>
                Generate for
                <select
                  value={invoiceForm.target}
                  onChange={(e) =>
                    setInvoiceForm({
                      ...invoiceForm,
                      target: e.target.value,
                      classId: classes[0]?._id || "",
                      studentId: students[0]?._id || "",
                    })
                  }
                >
                  <option value="class">Entire class</option>
                  <option value="student">Individual student</option>
                </select>
              </label>

              {invoiceForm.target === "class" ? (
                <label>
                  Class
                  <select
                    required
                    value={invoiceForm.classId}
                    onChange={(e) =>
                      setInvoiceForm({
                        ...invoiceForm,
                        classId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select class</option>
                    {classes.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name} ({c.level} {c.arm})
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label>
                  Student
                  <select
                    required
                    value={invoiceForm.studentId}
                    onChange={(e) =>
                      setInvoiceForm({
                        ...invoiceForm,
                        studentId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select student</option>
                    {students.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.firstName} {s.lastName} — {s.admissionNumber}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label>
                Due date (optional)
                <input
                  type="date"
                  value={invoiceForm.dueDate}
                  onChange={(e) =>
                    setInvoiceForm({ ...invoiceForm, dueDate: e.target.value })
                  }
                />
              </label>

              <label>
                Notes (optional)
                <textarea
                  rows={3}
                  value={invoiceForm.notes}
                  onChange={(e) =>
                    setInvoiceForm({ ...invoiceForm, notes: e.target.value })
                  }
                />
              </label>

              <button
                className={styles.primaryButton}
                disabled={
                  saving ||
                  !fees.length ||
                  (invoiceForm.target === "class"
                    ? !classes.length
                    : !students.length)
                }
              >
                {saving ? "Generating..." : "Generate invoices"}
              </button>
            </form>
          </section>
        </div>
      )}

      {selected && (
        <div
          className={styles.overlay}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <section className={`${styles.modal} ${styles.detailModal}`}>
            <div className={styles.modalHeading}>
              <div>
                <span className={styles.eyebrow}>INVOICE DETAILS</span>
                <h2>{selected.invoiceNumber}</h2>
                <p>{studentLabel(selected.studentId)}</p>
              </div>
              <button
                className={styles.close}
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
            </div>

            {detailLoading ? (
              <div className={styles.detailLoading}>
                <Loader2 className={styles.spinner} /> Loading invoice
                details...
              </div>
            ) : (
              <>
                <div className={styles.invoiceSummary}>
                  <div>
                    <span>Invoice total</span>
                    <strong>{money(selected.totalAmount)}</strong>
                  </div>
                  <div>
                    <span>Amount paid</span>
                    <strong>{money(selected.amountPaid)}</strong>
                  </div>
                  <div>
                    <span>Outstanding</span>
                    <strong>{money(selected.balance)}</strong>
                  </div>
                </div>

                <div className={styles.detailMeta}>
                  <span>Class: {classLabel(selected.classId)}</span>
                  <span>
                    Session: {selected.academicSession} · {selected.term}
                  </span>
                  <span>Status: {selected.status.replaceAll("_", " ")}</span>
                  <span>
                    Due:{" "}
                    {selected.dueDate
                      ? new Date(selected.dueDate).toLocaleDateString()
                      : "Not set"}
                  </span>
                </div>

                <h3 className={styles.sectionLabel}>Invoice items</h3>
                <div className={styles.feeItems}>
                  {selected.items?.map((item, i) => (
                    <div key={`${item.title}-${i}`}>
                      <span>{item.title}</span>
                      <strong>{money(item.amount)}</strong>
                    </div>
                  ))}
                </div>

                {selected.balance > 0 &&
                  selected.status !== "cancelled" &&
                  ["super_admin", "school_admin", "bursar"].includes(role) && (
                    <form
                      className={styles.paymentForm}
                      onSubmit={startPayment}
                    >
                      <h3>
                        <CreditCard size={18} /> Collect payment with Paystack
                      </h3>
                      <label>
                        Payer email
                        <input
                          required
                          type="email"
                          value={paymentEmail}
                          onChange={(e) => setPaymentEmail(e.target.value)}
                          placeholder="parent@example.com"
                        />
                      </label>

                      <label>
                        Amount (₦)
                        <input
                          required
                          type="number"
                          min="0.01"
                          max={(selected.balance / 100).toFixed(2)}
                          step="0.01"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          placeholder={
                            selected.allowInstallments
                              ? "Enter amount"
                              : (selected.balance / 100).toFixed(2)
                          }
                        />
                      </label>

                      {!selected.allowInstallments && (
                        <small>
                          This invoice requires full payment:{" "}
                          {money(selected.balance)}.
                        </small>
                      )}

                      <button
                        className={styles.primaryButton}
                        disabled={paying}
                      >
                        {paying ? (
                          <>
                            <Loader2 size={16} className={styles.spin} />{" "}
                            Redirecting...
                          </>
                        ) : (
                          <>
                            <CreditCard size={16} /> Continue to Paystack
                          </>
                        )}
                      </button>
                    </form>
                  )}

                {selected.balance > 0 &&
                  selected.status !== "cancelled" &&
                  ["super_admin", "school_admin", "bursar"].includes(role) && (
                    <form
                      className={styles.manualPaymentForm}
                      onSubmit={recordManualPayment}
                    >
                      <h3>
                        <Banknote size={18} /> Record payment received offline
                      </h3>
                      <p>
                        Use this for cash, bank transfers, POS or other payments
                        received by the school.
                      </p>
                      <div className={styles.formRow}>
                        <label>
                          Amount received (₦)
                          <input
                            required
                            type="number"
                            min="0.01"
                            max={(selected.balance / 100).toFixed(2)}
                            step="0.01"
                            value={manualAmount}
                            onChange={(e) => setManualAmount(e.target.value)}
                            placeholder={(selected.balance / 100).toFixed(2)}
                          />
                        </label>
                        <label>
                          Payment method
                          <select
                            value={manualMethod}
                            onChange={(e) =>
                              setManualMethod(
                                e.target.value as typeof manualMethod,
                              )
                            }
                          >
                            <option value="cash">Cash</option>
                            <option value="bank_transfer">Bank transfer</option>
                            <option value="pos">POS</option>
                            <option value="cheque">Cheque</option>
                            <option value="other">Other</option>
                          </select>
                        </label>
                      </div>
                      <div className={styles.formRow}>
                        <label>
                          Date received
                          <input
                            required
                            type="date"
                            value={manualPaidAt}
                            onChange={(e) => setManualPaidAt(e.target.value)}
                          />
                        </label>
                        <label>
                          Receipt / bank reference (optional)
                          <input
                            maxLength={100}
                            value={manualReceipt}
                            onChange={(e) => setManualReceipt(e.target.value)}
                            placeholder="e.g. RCPT-00125"
                          />
                        </label>
                      </div>
                      <label>
                        Notes (optional)
                        <textarea
                          rows={2}
                          maxLength={500}
                          value={manualNotes}
                          onChange={(e) => setManualNotes(e.target.value)}
                          placeholder="Additional payment details..."
                        />
                      </label>
                      {!selected.allowInstallments && (
                        <small>
                          This invoice requires full settlement:{" "}
                          {money(selected.balance)}.
                        </small>
                      )}
                      <button
                        className={styles.primaryButton}
                        disabled={recordingManual}
                      >
                        {recordingManual ? (
                          <>
                            <Loader2 size={16} className={styles.spin} />{" "}
                            Recording...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={16} /> Record manual payment
                          </>
                        )}
                      </button>
                    </form>
                  )}

                <h3 className={styles.sectionLabel}>Payment history</h3>
                <div className={styles.paymentList}>
                  {payments.map((payment) => (
                    <div key={payment._id}>
                      <div>
                        <strong>{money(payment.amount)}</strong>

                        <span>
                          {payment.gateway === "manual"
                            ? `Manual · ${(payment.paymentMethod || payment.channel || "other").replaceAll("_", " ")}`
                            : "Paystack"}
                        </span>

                        <span>
                          {payment.receiptNumber
                            ? `Receipt: ${payment.receiptNumber}`
                            : payment.reference}
                        </span>

                        {payment.initiatedBy && (
                          <small>
                            Recorded by:{" "}
                            {typeof payment.initiatedBy === "object"
                              ? payment.initiatedBy.name
                              : "School staff"}
                          </small>
                        )}
                      </div>

                      <div>
                        <span
                          className={`${styles.status} ${styles[payment.status] || ""}`}
                        >
                          {payment.status}
                        </span>

                        <small>
                          {payment.paidAt
                            ? new Date(payment.paidAt).toLocaleString()
                            : new Date(payment.createdAt).toLocaleString()}
                        </small>

                        {["success", "successful"].includes(
                          String(payment.status).toLowerCase(),
                        ) && (
                          <PaymentReceipt
                            school={{
                              name:
                                selectedSchool?.name ||
                                "Great Achievers International Schools",
                              code: selectedSchool?.code,
                            }}
                            invoice={selected}
                            payment={payment}
                          />
                        )}
                      </div>
                    </div>
                  ))}

                  {!payments.length && (
                    <p className={styles.empty}>
                      No payment attempts recorded for this invoice.
                    </p>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
