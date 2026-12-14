"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Banknote,
  BookOpen,
  CircleDollarSign,
  FileText,
  Loader2,
  Plus,
  Pencil,
  RefreshCw,
  Search,
  X,
  FileBarChart,
} from "lucide-react";
import api from "@/lib/api";
import styles from "./finance.module.css";

import FeeStructureModal from "./components/FeeStructureModal";
import GenerateInvoiceModal from "./components/GenerateInvoiceModal";
import InvoiceDetailModal from "./components/InvoiceDetailModal";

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
  isActive?: boolean;
}

interface FeeStructureRef {
  _id: string;
  name: string;
  level: string;
  feeCategory?: string;
  targetClassIds?: Array<string | { _id?: string; name?: string }>;
  academicSession: string;
  term: string;
  items: Array<{ title: string; amount: number; required: boolean }>;
  allowInstallments?: boolean;
  isActive?: boolean;
}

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
  "Something went wrong.";

const unwrap = <T,>(response: any, fallback: T): T => {
  const value = response?.data?.data;
  return (value === undefined || value === null ? fallback : value) as T;
};

const studentLabel = (value: any) =>
  typeof value === "object" && value
    ? `${value.firstName} ${value.lastName} (${value.admissionNumber})`
    : "Student record";

const classLabel = (value: any) =>
  typeof value === "object" && value
    ? `${value.name} — ${value.level} ${value.arm}`
    : "Class";

const feeTargetCount = (fee: FeeStructureRef) =>
  Array.isArray(fee.targetClassIds) ? fee.targetClassIds.length : 0;

export default function FinancePage() {
  const router = useRouter();

  const [schools, setSchools] = useState<School[]>([]);
  const [schoolId, setSchoolId] = useState("");
  const [role, setRole] = useState("");
  const [tab, setTab] = useState<"invoices" | "fees">("invoices");

  const [invoices, setInvoices] = useState<any[]>([]);
  const [fees, setFees] = useState<FeeStructureRef[]>([]);
  const [classes, setClasses] = useState<ClassRef[]>([]);
  const [students, setStudents] = useState<StudentRef[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [showFeeForm, setShowFeeForm] = useState(false);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [editingFee, setEditingFee] = useState<FeeStructureRef | null>(null);

  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const config = useCallback(
    () => ({ headers: { "x-school-id": schoolId } }),
    [schoolId],
  );

  const isAdmin = ADMIN.includes(role);
  const selectedSchool = schools.find((school) => school._id === schoolId);

  const loadData = useCallback(async () => {
    if (!schoolId) return;

    setRefreshing(true);
    setError("");

    try {
      const [invoiceRes, feeRes, classRes, studentRes] = await Promise.all([
        api.get("/finance/invoices", {
          ...config(),
          params: { limit: 100 },
        }),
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
    } catch (err) {
      setError(getError(err));
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [schoolId, config]);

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

        if ((err as any)?.response?.status === 401) {
          router.replace("/login");
        }
      }
    })();
  }, [router]);

  useEffect(() => {
    if (schoolId) void loadData();
  }, [schoolId, loadData]);

  const visibleInvoices = useMemo(() => {
    const query = search.trim().toLowerCase();

    return invoices.filter((invoice) => {
      const matchesStatus = status === "all" || invoice.status === status;
      const student = studentLabel(invoice.studentId).toLowerCase();

      const matchesSearch =
        !query ||
        String(invoice.invoiceNumber || "")
          .toLowerCase()
          .includes(query) ||
        student.includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [invoices, search, status]);

  const totals = useMemo(
    () =>
      invoices.reduce(
        (accumulator, invoice) => {
          if (invoice.status !== "cancelled") {
            accumulator.billed += Number(invoice.totalAmount) || 0;
            accumulator.paid += Number(invoice.amountPaid) || 0;
            accumulator.outstanding += Number(invoice.balance) || 0;
          }

          return accumulator;
        },
        { billed: 0, paid: 0, outstanding: 0 },
      ),
    [invoices],
  );

  const openInvoice = async (invoice: any) => {
    setSelectedInvoice(invoice);
    setPayments([]);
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

      setSelectedInvoice(detailRes.data?.data || invoice);
      setPayments(paymentRes.data?.payments || []);
    } catch (err) {
      setError(getError(err));
    } finally {
      setDetailLoading(false);
    }
  };

  const openCreateFeeForm = () => {
    setEditingFee(null);
    setError("");
    setShowFeeForm(true);
  };

  const openEditFeeForm = (fee: FeeStructureRef) => {
    setEditingFee(fee);
    setError("");
    setShowFeeForm(true);
  };

  const closeFeeForm = () => {
    setShowFeeForm(false);
    setEditingFee(null);
  };

  if (loading) {
    return (
      <main className={styles.loading}>
        <Loader2 className={styles.spinner} /> Loading finance management...
      </main>
    );
  }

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
              <FileBarChart size={17} /> Finance Reports
            </Link>

            <button
              className={styles.refreshButton}
              onClick={() => void loadData()}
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
            onChange={(event) => {
              setSchoolId(event.target.value);
              setSelectedInvoice(null);
              setEditingFee(null);
              setShowFeeForm(false);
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
            <button onClick={() => setError("")} aria-label="Dismiss error">
              <X size={16} />
            </button>
          </div>
        )}

        {notice && (
          <div className={styles.alertSuccess}>
            <span>{notice}</span>
            <button onClick={() => setNotice("")} aria-label="Dismiss notice">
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
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search invoice or student..."
                    />
                  </div>

                  <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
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
                                className={`${styles.status} ${
                                  styles[invoice.status] || ""
                                }`}
                              >
                                {String(invoice.status || "").replaceAll(
                                  "_",
                                  " ",
                                )}
                              </span>
                            </td>

                            <td>
                              <button
                                className={styles.viewButton}
                                onClick={() => void openInvoice(invoice)}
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
                      onClick={openCreateFeeForm}
                    >
                      <Plus size={17} /> Create fee structure
                    </button>
                  )}
                </div>

                <div className={styles.feeGrid}>
                  {fees.map((fee) => {
                    const targetCount = feeTargetCount(fee);
                    const hasTargeting =
                      Boolean(fee.feeCategory) && targetCount > 0;

                    return (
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
                          {fee.feeCategory || fee.level} · {fee.academicSession}{" "}
                          · {fee.term}
                        </p>

                        <div className={styles.feeItems}>
                          {fee.items?.map((item, index) => (
                            <div key={`${item.title}-${index}`}>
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
                                (sum, item) => sum + (Number(item.amount) || 0),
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

                        <small
                          style={{
                            display: "block",
                            marginTop: 7,
                            color: hasTargeting ? "inherit" : "#b45309",
                          }}
                        >
                          {hasTargeting
                            ? `${targetCount} target class(es) configured`
                            : "Target classes need to be configured"}
                        </small>

                        {isAdmin && (
                          <div style={{ marginTop: 14 }}>
                            <button
                              type="button"
                              className={styles.secondaryButton}
                              onClick={() => openEditFeeForm(fee)}
                            >
                              <Pencil size={15} /> Edit fee structure
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}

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

      <FeeStructureModal
        key={editingFee?._id || "new-fee-structure"}
        isOpen={showFeeForm}
        onClose={closeFeeForm}
        classes={classes}
        schoolId={schoolId}
        editingFee={editingFee}
        onSuccess={() => {
          setNotice(
            editingFee
              ? "Fee structure updated successfully."
              : "Fee structure created successfully.",
          );
          void loadData();
        }}
      />

      <GenerateInvoiceModal
        isOpen={showInvoiceForm}
        onClose={() => setShowInvoiceForm(false)}
        fees={fees}
        classes={classes}
        students={students}
        schoolId={schoolId}
        onSuccess={(message) => {
          setNotice(message);
          void loadData();
        }}
      />

      {selectedInvoice && (
        <InvoiceDetailModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
          payments={payments}
          schoolId={schoolId}
          role={role}
          selectedSchool={selectedSchool}
          refreshData={async () => {
            await loadData();
            await openInvoice(selectedInvoice);
          }}
        />
      )}

      {detailLoading && (
        <div aria-live="polite" style={{ display: "none" }}>
          Loading invoice details...
        </div>
      )}
    </main>
  );
}
