"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileBarChart,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  TrendingUp,
  Wallet,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";
import styles from "./reports.module.css";

type Tab = "overview" | "transactions" | "arrears" | "collections";

interface Overview {
  totalBilled: number;
  totalCollected: number;
  outstanding: number;
  invoiceCount: number;
  paidInvoices: number;
  unpaidInvoices: number;
  successfulPayments: number;
  pendingPayments: number;
  failedPayments: number;
  abandonedPayments: number;
}

interface Trend {
  month: string;
  amount: number;
  count: number;
}

interface Payment {
  _id: string;
  reference: string;
  gateway: string;
  paymentMethod?: string;
  amount: number;
  currency: string;
  status: string;
  channel?: string;
  receiptNumber?: string;
  paidAt?: string;
  createdAt: string;
  student?: {
    firstName?: string;
    lastName?: string;
    admissionNumber?: string;
  };
  invoice?: {
    invoiceNumber?: string;
    academicSession?: string;
    term?: string;
  };
  class?: {
    name?: string;
    level?: string;
    arm?: string;
  };
  initiatedBy?: {
    name?: string;
  };
}

interface Arrear {
  _id: string;
  invoiceNumber: string;
  academicSession: string;
  term: string;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  dueDate?: string;
  status: string;
  student?: {
    firstName?: string;
    lastName?: string;
    admissionNumber?: string;
  };
  class?: {
    name?: string;
    level?: string;
    arm?: string;
  };
}

interface CollectionGroup {
  _id: string | { session: string; term: string };
  amount: number;
  count: number;
}

interface FinanceFilters {
  from: string;
  to: string;
  academicSession: string;
  term: string;
}

const initialFilters: FinanceFilters = {
  from: "",
  to: "",
  academicSession: "",
  term: "",
};

const money = (amount = 0) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount / 100);

const dateLabel = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const monthLabel = (value: string) => {
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString("en-NG", {
    month: "short",
    year: "numeric",
  });
};

const studentName = (student?: Payment["student"] | Arrear["student"]) =>
  [student?.firstName, student?.lastName].filter(Boolean).join(" ") ||
  "Unknown student";

const methodLabel = (payment: Payment) => {
  if (payment.gateway === "paystack") {
    return payment.channel ? `Paystack · ${payment.channel}` : "Paystack";
  }

  return (payment.paymentMethod || "other")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

export default function FinanceReportsPage() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [filters, setFilters] = useState<FinanceFilters>(initialFilters);
  const [overview, setOverview] = useState<Overview | null>(null);
  const [trend, setTrend] = useState<Trend[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [arrears, setArrears] = useState<Arrear[]>([]);
  const [collections, setCollections] = useState<{
    totalCollected: number;
    successfulTransactions: number;
    bySession: CollectionGroup[];
    byTerm: CollectionGroup[];
    byMethod: CollectionGroup[];
  } | null>(null);

  const [paymentSearch, setPaymentSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [arrearsSearch, setArrearsSearch] = useState("");

  const [paymentPage, setPaymentPage] = useState(1);
  const [arrearsPage, setArrearsPage] = useState(1);
  const [paymentPages, setPaymentPages] = useState(1);
  const [arrearsPages, setArrearsPages] = useState(1);
  const [arrearsSummary, setArrearsSummary] = useState({
    totalOutstanding: 0,
    totalInvoices: 0,
    studentCount: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const filterParams = useMemo(
    () => ({
      ...(filters.from && { from: filters.from }),
      ...(filters.to && { to: filters.to }),
      ...(filters.academicSession && {
        academicSession: filters.academicSession,
      }),
      ...(filters.term && { term: filters.term }),
    }),
    [filters],
  );

  const loadOverview = useCallback(async () => {
    const [overviewResponse, collectionResponse] = await Promise.all([
      api.get("/finance/reports/overview", {
        params: filterParams,
      }),
      api.get("/finance/reports/collections", {
        params: filterParams,
      }),
    ]);

    setOverview(overviewResponse.data.overview);
    setTrend(overviewResponse.data.monthlyTrend || []);
    setCollections(collectionResponse.data);
  }, [filterParams]);

  const loadPayments = useCallback(async () => {
    const response = await api.get("/finance/reports/transactions", {
      params: {
        ...filterParams,
        page: paymentPage,
        limit: 15,
        search: paymentSearch || undefined,
        status: paymentStatus || undefined,
        method: paymentMethod || undefined,
      },
    });

    setPayments(response.data.payments || []);
    setPaymentPages(response.data.pagination?.pages || 1);
  }, [filterParams, paymentPage, paymentSearch, paymentStatus, paymentMethod]);

  const loadArrears = useCallback(async () => {
    const response = await api.get("/finance/reports/arrears", {
      params: {
        ...filterParams,
        page: arrearsPage,
        limit: 15,
        search: arrearsSearch || undefined,
      },
    });

    setArrears(response.data.invoices || []);
    setArrearsPages(response.data.pagination?.pages || 1);
    setArrearsSummary(
      response.data.summary || {
        totalOutstanding: 0,
        totalInvoices: 0,
        studentCount: 0,
      },
    );
  }, [filterParams, arrearsPage, arrearsSearch]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      await Promise.all([loadOverview(), loadPayments(), loadArrears()]);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          "Unable to load finance reports. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [loadOverview, loadPayments, loadArrears]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    setPaymentPage(1);
  }, [paymentSearch, paymentStatus, paymentMethod, filters]);

  useEffect(() => {
    setArrearsPage(1);
  }, [arrearsSearch, filters]);

  const updateFilter = (key: keyof FinanceFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const exportCsv = (type: "payments" | "arrears") => {
    const rows =
      type === "payments"
        ? payments.map((payment) => ({
            Date: dateLabel(payment.paidAt || payment.createdAt),
            Student: studentName(payment.student),
            AdmissionNumber: payment.student?.admissionNumber || "",
            Invoice: payment.invoice?.invoiceNumber || "",
            Reference: payment.reference,
            Method: methodLabel(payment),
            AmountNaira: (payment.amount / 100).toFixed(2),
            Status: payment.status,
            Receipt: payment.receiptNumber || "",
          }))
        : arrears.map((invoice) => ({
            Student: studentName(invoice.student),
            AdmissionNumber: invoice.student?.admissionNumber || "",
            Class: invoice.class?.name || "",
            Invoice: invoice.invoiceNumber,
            Session: invoice.academicSession,
            Term: invoice.term,
            BilledNaira: (invoice.totalAmount / 100).toFixed(2),
            PaidNaira: (invoice.amountPaid / 100).toFixed(2),
            OutstandingNaira: (invoice.balance / 100).toFixed(2),
            Status: invoice.status,
          }));

    if (!rows.length) return;

    const headers = Object.keys(rows[0]);
    const escapeCell = (value: unknown) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCell).join(","),
      ...rows.map((row) =>
        headers
          .map((header) => escapeCell(row[header as keyof typeof row]))
          .join(","),
      ),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${type}-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const maxTrend = Math.max(1, ...trend.map((item) => item.amount));

  const maxMethod = Math.max(
    1,
    ...(collections?.byMethod || []).map((item) => item.amount),
  );

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <Link href="/dashboard/finance" className={styles.backLink}>
            <ArrowLeft size={16} />
            Back to Finance
          </Link>

          <div className={styles.heading}>
            <div className={styles.headingIcon}>
              <FileBarChart size={23} />
            </div>
            <div>
              <h1>Finance Reports</h1>
              <p>Monitor collections, transactions and outstanding fees.</p>
            </div>
          </div>
        </div>

        <button
          className={styles.refreshButton}
          onClick={refresh}
          disabled={loading}
        >
          {loading ? (
            <Loader2 size={16} className={styles.spin} />
          ) : (
            <RefreshCw size={16} />
          )}
          Refresh
        </button>
      </header>

      <section className={styles.filters}>
        <div className={styles.filterTitle}>
          <Filter size={17} />
          Report filters
        </div>

        <label>
          From
          <input
            type="date"
            value={filters.from}
            onChange={(event) => updateFilter("from", event.target.value)}
          />
        </label>

        <label>
          To
          <input
            type="date"
            value={filters.to}
            onChange={(event) => updateFilter("to", event.target.value)}
          />
        </label>

        <label>
          Academic session
          <input
            placeholder="e.g. 2026/2027"
            value={filters.academicSession}
            onChange={(event) =>
              updateFilter("academicSession", event.target.value)
            }
          />
        </label>

        <label>
          Term
          <select
            value={filters.term}
            onChange={(event) => updateFilter("term", event.target.value)}
          >
            <option value="">All terms</option>
            <option value="First Term">First Term</option>
            <option value="Second Term">Second Term</option>
            <option value="Third Term">Third Term</option>
          </select>
        </label>

        <button
          className={styles.clearButton}
          onClick={() => setFilters(initialFilters)}
        >
          Clear filters
        </button>
      </section>

      {error && (
        <div className={styles.error}>
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      <nav className={styles.tabs}>
        {(
          [
            ["overview", "Overview"],
            ["transactions", "Transactions"],
            ["arrears", "Outstanding fees"],
            ["collections", "Collection reports"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={activeTab === key ? styles.activeTab : ""}
          >
            {label}
          </button>
        ))}
      </nav>

      {loading && !overview ? (
        <div className={styles.loading}>
          <Loader2 size={28} className={styles.spin} />
          <span>Loading finance reports...</span>
        </div>
      ) : (
        <>
          {activeTab === "overview" && (
            <section className={styles.section}>
              <div className={styles.kpiGrid}>
                <article className={styles.kpiCard}>
                  <div className={styles.kpiIcon}>
                    <FileBarChart size={20} />
                  </div>
                  <span>Total billed</span>
                  <strong>{money(overview?.totalBilled)}</strong>
                  <small>{overview?.invoiceCount || 0} invoices</small>
                </article>

                <article className={styles.kpiCard}>
                  <div className={`${styles.kpiIcon} ${styles.purple}`}>
                    <Wallet size={20} />
                  </div>
                  <span>Total collected</span>
                  <strong>{money(overview?.totalCollected)}</strong>
                  <small>
                    {overview?.successfulPayments || 0} successful payments
                  </small>
                </article>

                <article className={styles.kpiCard}>
                  <div className={`${styles.kpiIcon} ${styles.orange}`}>
                    <AlertCircle size={20} />
                  </div>
                  <span>Outstanding fees</span>
                  <strong>{money(overview?.outstanding)}</strong>
                  <small>
                    {overview?.unpaidInvoices || 0} invoices with balances
                  </small>
                </article>

                <article className={styles.kpiCard}>
                  <div className={`${styles.kpiIcon} ${styles.green}`}>
                    <CheckCircle2 size={20} />
                  </div>
                  <span>Paid invoices</span>
                  <strong>{overview?.paidInvoices || 0}</strong>
                  <small>
                    {overview?.pendingPayments || 0} pending transactions
                  </small>
                </article>
              </div>

              <div className={styles.panel}>
                <div className={styles.panelHeader}>
                  <div>
                    <h2>Monthly collection trend</h2>
                    <p>Successful payments grouped by payment month.</p>
                  </div>
                  <TrendingUp size={20} />
                </div>

                {trend.length ? (
                  <div className={styles.chart}>
                    {trend.map((item) => (
                      <div className={styles.chartColumn} key={item.month}>
                        <strong>{money(item.amount)}</strong>
                        <div className={styles.barTrack}>
                          <div
                            className={styles.bar}
                            style={{
                              height: `${Math.max(
                                4,
                                (item.amount / maxTrend) * 100,
                              )}%`,
                            }}
                          />
                        </div>
                        <span>{monthLabel(item.month)}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className={styles.empty}>
                    No successful collections found for this filter.
                  </div>
                )}
              </div>

              <div className={styles.statusGrid}>
                <div className={styles.statusCard}>
                  <span>Successful payments</span>
                  <strong>{overview?.successfulPayments || 0}</strong>
                </div>
                <div className={styles.statusCard}>
                  <span>Pending payments</span>
                  <strong>{overview?.pendingPayments || 0}</strong>
                </div>
                <div className={styles.statusCard}>
                  <span>Failed payments</span>
                  <strong>{overview?.failedPayments || 0}</strong>
                </div>
                <div className={styles.statusCard}>
                  <span>Abandoned payments</span>
                  <strong>{overview?.abandonedPayments || 0}</strong>
                </div>
              </div>
            </section>
          )}

          {activeTab === "transactions" && (
            <section className={styles.section}>
              <div className={styles.sectionHeading}>
                <div>
                  <h2>Payment transactions</h2>
                  <p>Review and reconcile recorded payments.</p>
                </div>
                <button
                  className={styles.exportButton}
                  onClick={() => exportCsv("payments")}
                >
                  <Download size={16} />
                  Export current page
                </button>
              </div>

              <div className={styles.tableFilters}>
                <div className={styles.searchBox}>
                  <Search size={17} />
                  <input
                    placeholder="Search student, invoice, reference..."
                    value={paymentSearch}
                    onChange={(event) => setPaymentSearch(event.target.value)}
                  />
                </div>

                <select
                  value={paymentStatus}
                  onChange={(event) => setPaymentStatus(event.target.value)}
                >
                  <option value="">All statuses</option>
                  <option value="successful">Successful</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="abandoned">Abandoned</option>
                </select>

                <select
                  value={paymentMethod}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                >
                  <option value="">All methods</option>
                  <option value="paystack">Paystack</option>
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank transfer</option>
                  <option value="pos">POS</option>
                  <option value="cheque">Cheque</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className={styles.tableWrap}>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Student</th>
                      <th>Invoice</th>
                      <th>Reference</th>
                      <th>Method</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((payment) => (
                      <tr key={payment._id}>
                        <td>
                          {dateLabel(payment.paidAt || payment.createdAt)}
                        </td>
                        <td>
                          <strong>{studentName(payment.student)}</strong>
                          <small>
                            {payment.student?.admissionNumber || "—"}
                          </small>
                        </td>
                        <td>{payment.invoice?.invoiceNumber || "—"}</td>
                        <td>
                          <span className={styles.reference}>
                            {payment.reference}
                          </span>
                          {payment.receiptNumber && (
                            <small>Receipt: {payment.receiptNumber}</small>
                          )}
                        </td>
                        <td>{methodLabel(payment)}</td>
                        <td className={styles.amount}>
                          {money(payment.amount)}
                        </td>
                        <td>
                          <span
                            className={`${styles.status} ${
                              styles[payment.status] || ""
                            }`}
                          >
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {!payments.length && (
                      <tr>
                        <td colSpan={7} className={styles.emptyCell}>
                          No transactions match these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>
                  Page {paymentPage} of {paymentPages}
                </span>
                <div>
                  <button
                    disabled={paymentPage <= 1}
                    onClick={() => setPaymentPage((page) => page - 1)}
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <button
                    disabled={paymentPage >= paymentPages}
                    onClick={() => setPaymentPage((page) => page + 1)}
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeTab === "arrears" && (
            <section className={styles.section}>
              <div className={styles.arrearsSummary}>
                <div>
                  <span>Total outstanding</span>
                  <strong>{money(arrearsSummary.totalOutstanding)}</strong>
                </div>
                <div>
                  <span>Invoices with balances</span>
                  <strong>{arrearsSummary.totalInvoices}</strong>
                </div>
                <div>
                  <span>Students owing</span>
                  <strong>{arrearsSummary.studentCount}</strong>
                </div>
              </div>

              <div className={styles.sectionHeading}>
                <div>
                  <h2>Outstanding fees</h2>
                  <p>Invoices that still have an unpaid balance.</p>
                </div>
                <button
                  className={styles.exportButton}
                  onClick={() => exportCsv("arrears")}
                >
                  <Download size={16} />
                  Export current page
                </button>
              </div>

              <div className={styles.tableFilters}>
                <div className={styles.searchBox}>
                  <Search size={17} />
                  <input
                    placeholder="Search student, admission number, invoice..."
                    value={arrearsSearch}
                    onChange={(event) => setArrearsSearch(event.target.value)}
                  />
                </div>
              </div>

              <div className={styles.tableWrap}>
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class</th>
                      <th>Invoice</th>
                      <th>Session / Term</th>
                      <th>Total billed</th>
                      <th>Paid</th>
                      <th>Outstanding</th>
                    </tr>
                  </thead>
                  <tbody>
                    {arrears.map((invoice) => (
                      <tr key={invoice._id}>
                        <td>
                          <strong>{studentName(invoice.student)}</strong>
                          <small>
                            {invoice.student?.admissionNumber || "—"}
                          </small>
                        </td>
                        <td>{invoice.class?.name || "—"}</td>
                        <td>{invoice.invoiceNumber}</td>
                        <td>
                          {invoice.academicSession}
                          <small>{invoice.term}</small>
                        </td>
                        <td>{money(invoice.totalAmount)}</td>
                        <td>{money(invoice.amountPaid)}</td>
                        <td className={styles.outstandingAmount}>
                          {money(invoice.balance)}
                        </td>
                      </tr>
                    ))}
                    {!arrears.length && (
                      <tr>
                        <td colSpan={7} className={styles.emptyCell}>
                          No outstanding invoices match these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className={styles.pagination}>
                <span>
                  Page {arrearsPage} of {arrearsPages}
                </span>
                <div>
                  <button
                    disabled={arrearsPage <= 1}
                    onClick={() => setArrearsPage((page) => page - 1)}
                  >
                    <ChevronLeft size={17} />
                  </button>
                  <button
                    disabled={arrearsPage >= arrearsPages}
                    onClick={() => setArrearsPage((page) => page + 1)}
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </section>
          )}

          {activeTab === "collections" && (
            <section className={styles.section}>
              <div className={styles.arrearsSummary}>
                <div>
                  <span>Total successful collections</span>
                  <strong>{money(collections?.totalCollected || 0)}</strong>
                </div>
                <div>
                  <span>Successful transactions</span>
                  <strong>{collections?.successfulTransactions || 0}</strong>
                </div>
              </div>

              <div className={styles.reportGrid}>
                <div className={styles.panel}>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>Collections by session</h2>
                      <p>Successful payment totals.</p>
                    </div>
                    <CalendarDays size={19} />
                  </div>
                  <div className={styles.reportList}>
                    {(collections?.bySession || []).map((item) => (
                      <div className={styles.reportRow} key={String(item._id)}>
                        <div>
                          <strong>{String(item._id || "Unspecified")}</strong>
                          <small>{item.count} transactions</small>
                        </div>
                        <strong>{money(item.amount)}</strong>
                      </div>
                    ))}
                    {!collections?.bySession?.length && (
                      <div className={styles.empty}>No collection data.</div>
                    )}
                  </div>
                </div>

                <div className={styles.panel}>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>Collections by term</h2>
                      <p>Session and term breakdown.</p>
                    </div>
                    <FileBarChart size={19} />
                  </div>
                  <div className={styles.reportList}>
                    {(collections?.byTerm || []).map((item) => {
                      const key = item._id as {
                        session: string;
                        term: string;
                      };
                      return (
                        <div
                          className={styles.reportRow}
                          key={`${key.session}-${key.term}`}
                        >
                          <div>
                            <strong>{key.term}</strong>
                            <small>
                              {key.session} · {item.count} payments
                            </small>
                          </div>
                          <strong>{money(item.amount)}</strong>
                        </div>
                      );
                    })}
                    {!collections?.byTerm?.length && (
                      <div className={styles.empty}>No collection data.</div>
                    )}
                  </div>
                </div>

                <div className={`${styles.panel} ${styles.fullPanel}`}>
                  <div className={styles.panelHeader}>
                    <div>
                      <h2>Collections by payment method</h2>
                      <p>Successful collections grouped by method.</p>
                    </div>
                    <Banknote size={19} />
                  </div>

                  <div className={styles.methodList}>
                    {(collections?.byMethod || []).map((item) => (
                      <div className={styles.methodRow} key={String(item._id)}>
                        <div className={styles.methodHeading}>
                          <strong>
                            {String(item._id || "Other")
                              .replaceAll("_", " ")
                              .replace(/\b\w/g, (letter) =>
                                letter.toUpperCase(),
                              )}
                          </strong>
                          <span>{money(item.amount)}</span>
                        </div>
                        <div className={styles.methodTrack}>
                          <div
                            className={styles.methodBar}
                            style={{
                              width: `${(item.amount / maxMethod) * 100}%`,
                            }}
                          />
                        </div>
                        <small>{item.count} successful transactions</small>
                      </div>
                    ))}
                    {!collections?.byMethod?.length && (
                      <div className={styles.empty}>No collection data.</div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
