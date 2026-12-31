"use client";
import { isCoreSchoolFeeTitle } from "@/lib/feeItems";

import { FormEvent, useState } from "react";
import { X, Loader2, CreditCard, Banknote, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";
import styles from "../finance.module.css";
import PaymentReceipt from "../PaymentReceipt";

type InvoiceItemAction = "required" | "optional" | "remove";

interface Props {
  invoice: any;
  onClose: () => void;
  payments: any[];
  schoolId: string;
  role: string;
  selectedSchool: any;
  refreshData: () => Promise<void>;
}

const money = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((Number(kobo) || 0) / 100);
const studentLabel = (value: any) =>
  typeof value === "object" && value
    ? `${value.firstName} ${value.lastName} (${value.admissionNumber})`
    : "Student record";
const classLabel = (value: any) =>
  typeof value === "object" && value
    ? `${value.name} — ${value.level} ${value.arm}`
    : "Class";

export default function InvoiceDetailModal({
  invoice,
  onClose,
  payments,
  schoolId,
  role,
  selectedSchool,
  refreshData,
}: Props) {
  const [paying, setPaying] = useState(false);
  const [recordingManual, setRecordingManual] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [savingItems, setSavingItems] = useState(false);
  const [itemActions, setItemActions] = useState<Record<number, InvoiceItemAction>>(() => {
    const repairs: Record<number, InvoiceItemAction> = {};
    (invoice.items || []).forEach((item: any, index: number) => {
      if (
        isCoreSchoolFeeTitle(item.title) &&
        (item.required === false || item.selected === false)
      ) {
        repairs[index] = "required";
      }
    });
    return repairs;
  });

  const [paymentEmail, setPaymentEmail] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [manualMethod, setManualMethod] = useState("cash");
  const [manualReceipt, setManualReceipt] = useState("");
  const [manualPaidAt, setManualPaidAt] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [manualNotes, setManualNotes] = useState("");
  const canEditInvoiceItems =
    ["super_admin", "school_admin"].includes(role) && invoice.status !== "cancelled";
  const itemEditLocked =
    Number(invoice.reservedAmount || 0) > 0 ||
    payments.some(
      (payment) =>
        payment.status === "pending" ||
        (payment.status === "successful" && payment.needsReview === true),
    );
  const hasItemChanges = Object.keys(itemActions).length > 0;

  const setItemAction = (index: number, action: InvoiceItemAction) => {
    const originalAction: InvoiceItemAction =
      invoice.items?.[index]?.required === false ? "optional" : "required";

    setItemActions((current) => {
      const next = { ...current };
      if (action === originalAction) delete next[index];
      else next[index] = action;
      return next;
    });
  };

  const saveInvoiceItems = async () => {
    if (!canEditInvoiceItems || itemEditLocked || !hasItemChanges || savingItems) return;

    setSavingItems(true);
    setError("");
    setNotice("");

    try {
      const changes = Object.entries(itemActions).map(([index, action]) => ({
        index: Number(index),
        action,
      }));
      const response = await api.patch(
        `/finance/invoices/${invoice._id}/items`,
        { changes },
        { headers: { "x-school-id": schoolId } },
      );

      setItemActions({});
      setNotice(response.data?.message || "Invoice items updated successfully.");
      await refreshData();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update invoice items. Refresh and try again.",
      );
    } finally {
      setSavingItems(false);
    }
  };

  const startPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (hasItemChanges) {
      setError("Save or discard your invoice-item changes before starting a payment.");
      return;
    }
    const naira = Number(paymentAmount);
    if (!paymentEmail.trim() || !Number.isFinite(naira) || naira <= 0) {
      setError("Enter a valid email and amount.");
      return;
    }
    setPaying(true);
    setError("");
    try {
      sessionStorage.setItem("ga_payment_school_id", schoolId);
      const res = await api.post(
        "/payments/initialize",
        {
          invoiceId: invoice._id,
          email: paymentEmail.trim(),
          amount: Math.round(naira * 100),
        },
        { headers: { "x-school-id": schoolId } },
      );
      const url = res.data?.checkout?.authorizationUrl;
      if (!url) throw new Error("No checkout URL.");
      window.location.assign(url);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to initialize.");
      setPaying(false);
    }
  };

  const recordManualPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (hasItemChanges) {
      setError("Save or discard your invoice-item changes before recording a payment.");
      return;
    }
    const naira = Number(manualAmount);
    if (!Number.isFinite(naira) || naira <= 0) {
      setError("Enter a valid amount.");
      return;
    }
    if (Math.round(naira * 100) > invoice.balance) {
      setError("Amount exceeds balance.");
      return;
    }

    setRecordingManual(true);
    setError("");
    setNotice("");
    try {
      const res = await api.post(
        "/payments/manual",
        {
          invoiceId: invoice._id,
          amount: Math.round(naira * 100),
          paymentMethod: manualMethod,
          ...(manualReceipt.trim()
            ? { receiptNumber: manualReceipt.trim() }
            : {}),
          paidAt: manualPaidAt,
          ...(manualNotes.trim() ? { notes: manualNotes.trim() } : {}),
        },
        { headers: { "x-school-id": schoolId } },
      );

      setNotice(res.data?.message || "Manual payment recorded.");
      setManualAmount("");
      setManualReceipt("");
      setManualNotes("");
      await refreshData();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to record.");
    } finally {
      setRecordingManual(false);
    }
  };

  return (
    <div
      className={styles.overlay}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className={`${styles.modal} ${styles.detailModal}`}>
        <div className={styles.modalHeading}>
          <div>
            <span className={styles.eyebrow}>INVOICE DETAILS</span>
            <h2>{invoice.invoiceNumber}</h2>
            <p>{studentLabel(invoice.studentId)}</p>
          </div>
          <button className={styles.close} onClick={onClose}>
            <X />
          </button>
        </div>

        {error && (
          <div className={styles.alertError} style={{ marginBottom: 15 }}>
            {error}
          </div>
        )}
        {notice && (
          <div className={styles.alertSuccess} style={{ marginBottom: 15 }}>
            {notice}
          </div>
        )}

        <div className={styles.invoiceSummary}>
          <div>
            <span>Invoice total</span>
            <strong>{money(invoice.totalAmount)}</strong>
          </div>
          <div>
            <span>Amount paid</span>
            <strong>{money(invoice.amountPaid)}</strong>
          </div>
          <div>
            <span>Outstanding</span>
            <strong>{money(invoice.balance)}</strong>
          </div>
        </div>

        <div className={styles.detailMeta}>
          <span>Class: {classLabel(invoice.classId)}</span>
          <span>
            Session: {invoice.academicSession} · {invoice.term}
          </span>
          <span>Status: {invoice.status.replaceAll("_", " ")}</span>
          <span>
            Due:{" "}
            {invoice.dueDate
              ? new Date(invoice.dueDate).toLocaleDateString()
              : "Not set"}
          </span>
        </div>

        <h3 className={styles.sectionLabel}>Invoice items</h3>
        <div className={styles.feeItems}>
          {invoice.items?.map((item: any, i: number) => {
            const required = isCoreSchoolFeeTitle(item.title) || item.required !== false;
            const included = required || item.selected !== false;
            const action = itemActions[i] || (required ? "required" : "optional");
            const markedForRemoval = action === "remove";

            return (
              <div
                key={`${item.title}-${i}`}
                style={{ alignItems: "center", gap: 12 }}
              >
                <span style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ textDecoration: markedForRemoval ? "line-through" : "none" }}>
                    {item.title}
                  </span>
                  <small style={{ color: markedForRemoval ? "#b91c1c" : "#777184", fontSize: 11 }}>
                    {markedForRemoval
                      ? "Marked for removal"
                      : action === "required"
                        ? "Required Â· included in outstanding balance"
                        : included
                          ? "Optional Â· currently selected"
                          : "Optional Â· not included in compulsory balance"}
                  </small>
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <strong>{money(item.amount)}</strong>
                  {canEditInvoiceItems && !isCoreSchoolFeeTitle(item.title) && (
                    <select
                      aria-label={`Change ${item.title} invoice status`}
                      value={action}
                      disabled={itemEditLocked || savingItems || paying || recordingManual}
                      onChange={(event) =>
                        setItemAction(i, event.target.value as InvoiceItemAction)
                      }
                      className={styles.invoiceItemSelect}
                    >
                      <option value="required">Required</option>
                      <option value="optional">Optional</option>
                      <option value="remove">Remove</option>
                    </select>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {canEditInvoiceItems && (
          <div style={{ marginTop: 12, display: "grid", gap: 9 }}>
            {itemEditLocked && (
              <p style={{ margin: 0, color: "#b45309", fontSize: 12 }}>
                Editing is locked while a payment is pending, reserved, or awaiting accounts review.
              </p>
            )}
            {hasItemChanges && (
              <p style={{ margin: 0, color: "#7c3aed", fontSize: 12 }}>
                You have unsaved invoice-item changes. Save them before collecting a payment.
              </p>
            )}
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => void saveInvoiceItems()}
              disabled={!hasItemChanges || itemEditLocked || savingItems || paying || recordingManual}
            >
              {savingItems ? "Saving invoice items..." : "Save invoice item changes"}
            </button>
          </div>
        )}

        {invoice.balance > 0 &&
          invoice.status !== "cancelled" &&
          ["super_admin", "school_admin", "bursar"].includes(role) && (
            <>
              <form className={styles.paymentForm} onSubmit={startPayment}>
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
                    max={(invoice.balance / 100).toFixed(2)}
                    step="0.01"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    placeholder={
                      invoice.allowInstallments
                        ? "Enter amount"
                        : (invoice.balance / 100).toFixed(2)
                    }
                  />
                </label>
                {!invoice.allowInstallments && (
                  <small>
                    Requires full payment: {money(invoice.balance)}.
                  </small>
                )}
                <button className={styles.primaryButton} disabled={paying || hasItemChanges}>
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
                      max={(invoice.balance / 100).toFixed(2)}
                      step="0.01"
                      value={manualAmount}
                      onChange={(e) => setManualAmount(e.target.value)}
                      placeholder={(invoice.balance / 100).toFixed(2)}
                    />
                  </label>
                  <label>
                    Payment method
                    <select
                      value={manualMethod}
                      onChange={(e) => setManualMethod(e.target.value)}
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
                    Receipt / reference (optional)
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
                  />
                </label>
                <button
                  className={styles.primaryButton}
                  disabled={recordingManual || hasItemChanges}
                >
                  {recordingManual ? (
                    <>
                      <Loader2 size={16} className={styles.spin} /> Recording...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} /> Record manual payment
                    </>
                  )}
                </button>
              </form>
            </>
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
                      name: selectedSchool?.name || "Great Achievers",
                      code: selectedSchool?.code,
                    }}
                    invoice={invoice}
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
      </section>
    </div>
  );
}
