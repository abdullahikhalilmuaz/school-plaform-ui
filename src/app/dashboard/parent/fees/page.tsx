"use client";

import { isCoreSchoolFeeTitle } from "@/lib/feeItems";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Banknote,
  CreditCard,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import api from "@/lib/api";
import styles from "../portal.module.css";

interface StudentInfo {
  _id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  admissionNumber: string;
}

interface Invoice {
  _id: string;
  invoiceNumber: string;
  studentId: StudentInfo | string;
  classId?: { name: string; level?: string; arm?: string } | string;
  academicSession: string;
  term: string;
  totalAmount: number;
  amountPaid: number;
  balance: number;
  reservedAmount?: number;
  status: string;
  allowInstallments: boolean;
  dueDate?: string;
  items?: {
    title: string;
    amount: number;
    required: boolean;
    selected?: boolean;
  }[];
}

const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((amount || 0) / 100);

const studentName = (student: Invoice["studentId"]) =>
  typeof student === "string"
    ? "Student"
    : [student.firstName, student.middleName, student.lastName]
        .filter(Boolean)
        .join(" ");

export default function ParentFeesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [amount, setAmount] = useState("");
  const [paying, setPaying] = useState(false);
  const [savingOptions, setSavingOptions] = useState(false);
  const [optionalSelections, setOptionalSelections] = useState<number[]>([]);
  const [filter, setFilter] = useState("all");

  const loadInvoices = async () => {
    setRefreshing(true);
    setError("");
    try {
      const response = await api.get("/parent/invoices");
      setInvoices(response.data?.data?.invoices || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to load school fee invoices.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const totals = useMemo(
    () =>
      invoices.reduce(
        (acc, invoice) => {
          if (invoice.status !== "cancelled") {
            acc.billed += invoice.totalAmount || 0;
            acc.paid += invoice.amountPaid || 0;
            acc.balance += invoice.balance || 0;
          }
          return acc;
        },
        { billed: 0, paid: 0, balance: 0 },
      ),
    [invoices],
  );

  const visibleInvoices = invoices.filter(
    (invoice) => filter === "all" || invoice.status === filter,
  );

  const invoiceOptionalIndexes = (invoice: Invoice) =>
    (invoice.items || []).flatMap((item, index) =>
      !isCoreSchoolFeeTitle(item.title) &&
      item.required === false &&
      item.selected !== false
        ? [index]
        : [],
    );

  const optionalChoicesChanged = (invoice: Invoice) => {
    const original = invoiceOptionalIndexes(invoice).sort((a, b) => a - b);
    const current = [...optionalSelections].sort((a, b) => a - b);
    return JSON.stringify(original) !== JSON.stringify(current);
  };

  const saveOptionalChoices = async () => {
    if (!selected || savingOptions || paying) return;
    setSavingOptions(true);
    setError("");
    setNotice("");
    try {
      const response = await api.patch(
        `/parent/invoices/${selected._id}/options`,
        { selectedOptionalIndexes: optionalSelections },
      );
      const updated: Invoice = response.data?.data;
      if (!updated?._id)
        throw new Error("The server did not return the updated invoice.");
      setSelected(updated);
      setInvoices((current) =>
        current.map((invoice) =>
          invoice._id === updated._id ? updated : invoice,
        ),
      );
      setAmount((updated.balance / 100).toFixed(2));
      setOptionalSelections(invoiceOptionalIndexes(updated));
      setNotice(response.data?.message || "Optional fee choices saved.");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save optional fee choices.",
      );
    } finally {
      setSavingOptions(false);
    }
  };

  const startPayment = async (event: FormEvent) => {
    event.preventDefault();
    if (!selected) return;
    if (optionalChoicesChanged(selected)) {
      setError("Save your optional fee choices before continuing to payment.");
      return;
    }

    const naira = Number(amount);
    const kobo = Math.round(naira * 100);

    if (!Number.isFinite(naira) || naira <= 0 || !Number.isSafeInteger(kobo)) {
      setError("Enter a valid payment amount.");
      return;
    }

    if (kobo > selected.balance) {
      setError("Payment cannot exceed the outstanding balance.");
      return;
    }

    setPaying(true);
    setError("");
    setNotice("");

    try {
      const response = await api.post("/parent/payments/initialize", {
        invoiceId: selected._id,
        amount: kobo,
      });

      const checkoutUrl = response.data?.checkout?.authorizationUrl;
      if (!checkoutUrl)
        throw new Error("Paystack did not return a checkout URL.");

      window.location.assign(checkoutUrl);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to start payment.",
      );
      setPaying(false);
    }
  };

  const openPayment = (invoice: Invoice) => {
    setSelected(invoice);
    setAmount((invoice.balance / 100).toFixed(2));
    setOptionalSelections(invoiceOptionalIndexes(invoice));
    setError("");
    setNotice("");
  };

  return (
    <main className={styles.page}>
      <header className={styles.heading}>
        <div>
          <span className={styles.eyebrow}>FEES & BILLING</span>
          <h1>School Fees</h1>
          <p>
            Review invoices, outstanding balances and make secure online
            payments.
          </p>
        </div>
        <div className={styles.actions}>
          <button
            className={styles.secondaryButton}
            onClick={loadInvoices}
            disabled={refreshing}
          >
            <RefreshCw size={15} /> Refresh
          </button>
          <Link
            href="/dashboard/parent/payments"
            className={styles.secondaryButton}
          >
            Payment history <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <section className={styles.stats}>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Total billed{" "}
            <span className={styles.statIcon}>
              <FileText size={18} />
            </span>
          </div>
          <strong>{money(totals.billed)}</strong>
          <small>{invoices.length} invoice(s)</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Amount paid{" "}
            <span className={styles.statIcon}>
              <Banknote size={18} />
            </span>
          </div>
          <strong>{money(totals.paid)}</strong>
          <small>Confirmed payments</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>
            Outstanding{" "}
            <span className={styles.statIcon}>
              <CreditCard size={18} />
            </span>
          </div>
          <strong>{money(totals.balance)}</strong>
          <small>Remaining fee balance</small>
        </article>
      </section>

      {error && <div className={styles.error}>{error}</div>}
      {notice && <div className={styles.success}>{notice}</div>}

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Invoices</h2>
            <p>Your linked children's fee invoices</p>
          </div>
          <select
            className={styles.select}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All invoices</option>
            <option value="unpaid">Unpaid</option>
            <option value="partially_paid">Partially paid</option>
            <option value="paid">Paid</option>
            <option value="no_charge">No charge</option>
            <option value="overdue">Overdue</option>
          </select>
        </div>

        {loading ? (
          <div className={styles.loading}>
            <Loader2 size={23} /> Loading invoices...
          </div>
        ) : visibleInvoices.length === 0 ? (
          <div className={styles.empty}>
            <strong>No invoices found</strong>
            School fee invoices for your linked children will appear here.
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Student</th>
                  <th>Session / Term</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Balance</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleInvoices.map((invoice) => (
                  <tr key={invoice._id}>
                    <td>
                      <strong>{invoice.invoiceNumber}</strong>
                    </td>
                    <td>{studentName(invoice.studentId)}</td>
                    <td>
                      {invoice.academicSession}
                      <small>{invoice.term}</small>
                    </td>
                    <td>{money(invoice.totalAmount)}</td>
                    <td>{money(invoice.amountPaid)}</td>
                    <td>
                      <strong>{money(invoice.balance)}</strong>
                    </td>
                    <td>
                      <span
                        className={`${styles.status} ${styles[invoice.status] || ""}`}
                      >
                        {invoice.status.replaceAll("_", " ")}
                      </span>
                    </td>
                    <td>
                      {invoice.balance > 0 && invoice.status !== "cancelled" ? (
                        <button
                          className={styles.primaryButton}
                          onClick={() => openPayment(invoice)}
                        >
                          Pay now
                        </button>
                      ) : invoice.status !== "cancelled" &&
                        invoice.amountPaid === 0 &&
                        invoice.items?.some(
                          (item) =>
                            !isCoreSchoolFeeTitle(item.title) &&
                            item.required === false,
                        ) ? (
                        <button
                          className={styles.secondaryButton}
                          onClick={() => openPayment(invoice)}
                        >
                          Review fee options
                        </button>
                      ) : (
                        <span
                          className={`${styles.status} ${styles[invoice.status] || ""}`}
                        >
                          {invoice.status === "no_charge"
                            ? "No charge"
                            : "Settled"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Pay invoice {selected.invoiceNumber}</h2>
              <p>
                {studentName(selected.studentId)} · {selected.academicSession} ·{" "}
                {selected.term}
              </p>
            </div>
            <button
              className={styles.secondaryButton}
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <div className={styles.invoiceDetails}>
            <div className={styles.invoiceMetric}>
              <span>Invoice total</span>
              <strong>{money(selected.totalAmount)}</strong>
            </div>
            <div className={styles.invoiceMetric}>
              <span>Already paid</span>
              <strong>{money(selected.amountPaid)}</strong>
            </div>
            <div className={styles.invoiceMetric}>
              <span>Outstanding</span>
              <strong>{money(selected.balance)}</strong>
            </div>
          </div>

          {selected.items && selected.items.length > 0 && (
            <div
              style={{
                display: "grid",
                gap: 10,
                marginTop: 18,
                padding: 15,
                border: "1px solid #e5dfed",
                borderRadius: 14,
              }}
            >
              <div>
                <strong>Invoice fee items</strong>
                <p
                  style={{ margin: "4px 0 0", color: "#777184", fontSize: 12 }}
                >
                  Required fees are included. Optional items are only charged
                  when selected.
                </p>
              </div>
              {selected.items.map((item, index) => {
                const checked =
                  item.required !== false || optionalSelections.includes(index);
                return (
                  <label
                    key={`${item.title}-${index}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "8px 0",
                      borderBottom: "1px solid #eee8f5",
                      fontSize: 13,
                    }}
                  >
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 9 }}
                    >
                      {!isCoreSchoolFeeTitle(item.title) &&
                      item.required === false ? (
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={
                            savingOptions ||
                            paying ||
                            selected.amountPaid > 0 ||
                            Number(selected.reservedAmount || 0) > 0
                          }
                          onChange={(event) =>
                            setOptionalSelections((current) =>
                              event.target.checked
                                ? [...new Set([...current, index])]
                                : current.filter((value) => value !== index),
                            )
                          }
                        />
                      ) : (
                        <span aria-label="Required">✓</span>
                      )}
                      <span>
                        {item.title}{" "}
                        {!isCoreSchoolFeeTitle(item.title) &&
                        item.required === false
                          ? "(optional)"
                          : "(required)"}
                      </span>
                    </span>
                    <strong>{money(item.amount)}</strong>
                  </label>
                );
              })}
              {selected.items.some(
                (item) =>
                  !isCoreSchoolFeeTitle(item.title) && item.required === false,
              ) && (
                <button
                  type="button"
                  className={styles.secondaryButton}
                  onClick={saveOptionalChoices}
                  disabled={
                    savingOptions ||
                    paying ||
                    selected.amountPaid > 0 ||
                    Number(selected.reservedAmount || 0) > 0 ||
                    !optionalChoicesChanged(selected)
                  }
                >
                  {savingOptions ? "Saving choices..." : "Save fee choices"}
                </button>
              )}
            </div>
          )}

          {selected.balance > 0 ? (
            <form className={styles.form} onSubmit={startPayment}>
              <label>
                Amount to pay (₦)
                <input
                  className={styles.textInput}
                  type="number"
                  min="0.01"
                  max={(selected.balance / 100).toFixed(2)}
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </label>

              {!selected.allowInstallments && (
                <small>
                  This invoice requires full settlement. Installments are not
                  enabled.
                </small>
              )}

              {selected.allowInstallments && (
                <small>
                  You may pay part or all of the outstanding balance.
                </small>
              )}

              <button
                className={styles.primaryButton}
                disabled={
                  paying || savingOptions || optionalChoicesChanged(selected)
                }
              >
                {paying ? (
                  <>
                    <Loader2 size={16} /> Connecting to Paystack...
                  </>
                ) : (
                  <>
                    <CreditCard size={16} /> Continue to secure payment
                  </>
                )}
              </button>
            </form>
          ) : (
            <p style={{ marginTop: 14, color: "#777184", fontSize: 12 }}>
              No payment is currently due. You can still select optional fee
              items above and save your choices.
            </p>
          )}
        </section>
      )}

      <footer className={styles.footerNote}>
        Payments are processed securely through Paystack.
      </footer>
    </main>
  );
}
