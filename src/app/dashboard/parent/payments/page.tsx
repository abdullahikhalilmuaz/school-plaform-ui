
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, FileText, Loader2, Printer, RefreshCw } from "lucide-react";
import api from "@/lib/api";
import styles from "../portal.module.css";

interface StudentInfo {
  firstName: string;
  middleName?: string;
  lastName: string;
  admissionNumber: string;
}

interface InvoiceInfo {
  invoiceNumber: string;
  academicSession: string;
  term: string;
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
  invoice?: InvoiceInfo;
  student?: StudentInfo;
}

const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((amount || 0) / 100);

const name = (student?: StudentInfo) =>
  student
    ? [student.firstName, student.middleName, student.lastName].filter(Boolean).join(" ")
    : "Student";

export default function ParentPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Payment | null>(null);

  const loadPayments = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get("/parent/payments");
      setPayments(response.data?.data || []);
    } catch (err: any) {
      setError(err.response?.data?.message || "Unable to load payment history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPayments(); }, []);

  const successful = payments.filter((p) => p.status === "successful");
  const totalPaid = successful.reduce((sum, p) => sum + p.amount, 0);

  const printReceipt = (payment: Payment) => {
    setSelected(payment);
    window.setTimeout(() => window.print(), 150);
  };

  return (
    <main className={styles.page}>
      <header className={`${styles.heading} ${styles.noPrint}`}>
        <div>
          <span className={styles.eyebrow}>TRANSACTION RECORDS</span>
          <h1>Payment History</h1>
          <p>Review transactions and print receipts for confirmed payments.</p>
        </div>
        <div className={styles.actions}>
          <button className={styles.secondaryButton} onClick={loadPayments}>
            <RefreshCw size={15} /> Refresh
          </button>
          <Link href="/dashboard/parent/fees" className={styles.secondaryButton}>
            School fees <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <section className={`${styles.stats} ${styles.noPrint}`}>
        <article className={styles.stat}>
          <div className={styles.statTop}>Total transactions <span className={styles.statIcon}><FileText size={18} /></span></div>
          <strong>{payments.length}</strong>
          <small>All payment attempts</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>Successful payments <span className={styles.statIcon}><Download size={18} /></span></div>
          <strong>{successful.length}</strong>
          <small>Confirmed transactions</small>
        </article>
        <article className={styles.stat}>
          <div className={styles.statTop}>Total paid <span className={styles.statIcon}><FileText size={18} /></span></div>
          <strong>{money(totalPaid)}</strong>
          <small>Successfully collected payments</small>
        </article>
      </section>

      {error && <div className={`${styles.error} ${styles.noPrint}`}>{error}</div>}

      {selected && (
        <section className={styles.printArea}>
          <div style={{ maxWidth: 650, margin: "0 auto", border: "1px solid #ddd", padding: 32 }}>
            <div style={{ textAlign: "center", borderBottom: "1px solid #ddd", paddingBottom: 20 }}>
              <h1 style={{ margin: 0, fontSize: 23 }}>GREAT ACHIEVERS</h1>
              <p style={{ margin: "7px 0 0", color: "#666" }}>Official Payment Receipt</p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", margin: "22px 0" }}>
              <div>
                <strong>Receipt number</strong>
                <p>{selected.receiptNumber || selected.reference}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <strong>Payment date</strong>
                <p>{new Date(selected.paidAt || selected.createdAt).toLocaleString("en-NG")}</p>
              </div>
            </div>

            <div style={{ lineHeight: 2, fontSize: 13 }}>
              <p><strong>Student:</strong> {name(selected.student)}</p>
              <p><strong>Admission number:</strong> {selected.student?.admissionNumber || "—"}</p>
              <p><strong>Invoice:</strong> {selected.invoice?.invoiceNumber || "—"}</p>
              <p><strong>Academic session:</strong> {selected.invoice?.academicSession || "—"}</p>
              <p><strong>Term:</strong> {selected.invoice?.term || "—"}</p>
              <p><strong>Transaction reference:</strong> {selected.reference}</p>
              <p><strong>Payment channel:</strong> {selected.channel || selected.paymentMethod || selected.gateway}</p>
              <p><strong>Status:</strong> {selected.status}</p>
            </div>

            <div style={{ borderTop: "1px solid #ddd", marginTop: 22, paddingTop: 18, display: "flex", justifyContent: "space-between" }}>
              <strong>Amount received</strong>
              <strong style={{ fontSize: 22 }}>{money(selected.amount)}</strong>
            </div>
            <p style={{ textAlign: "center", color: "#777", fontSize: 11, marginTop: 30 }}>
              This receipt confirms the payment recorded by Great Achievers International Schools.
            </p>
          </div>
        </section>
      )}

      <section className={`${styles.panel} ${styles.noPrint}`}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Transactions</h2>
            <p>Your payment records across all linked children</p>
          </div>
        </div>

        {loading ? (
          <div className={styles.loading}><Loader2 size={23} /> Loading transactions...</div>
        ) : payments.length === 0 ? (
          <div className={styles.empty}>
            <strong>No payment records yet</strong>
            Your successful payments and payment attempts will appear here.
          </div>
        ) : (
          payments.map((payment) => (
            <article className={styles.paymentCard} key={payment._id}>
              <div>
                <h3>{name(payment.student)}</h3>
                <p>
                  {payment.invoice?.invoiceNumber || "Invoice"} · {payment.reference}
                </p>
                <p>
                  {new Date(payment.paidAt || payment.createdAt).toLocaleString("en-NG")}
                  {" · "}{payment.channel || payment.paymentMethod || payment.gateway}
                </p>
                {payment.receiptNumber && <p>Receipt: {payment.receiptNumber}</p>}
              </div>
              <div>
                <div className={styles.paymentAmount}>{money(payment.amount)}</div>
                <div style={{ margin: "8px 0" }}>
                  <span className={`${styles.status} ${styles[payment.status] || ""}`}>{payment.status}</span>
                </div>
                {payment.status === "successful" && (
                  <button className={styles.receipt} onClick={() => printReceipt(payment)}>
                    <Printer size={14} style={{ display: "inline", verticalAlign: "middle" }} /> Print receipt
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </section>

      <div className={styles.noPrint}>
        {selected && (
          <button className={styles.secondaryButton} onClick={() => setSelected(null)}>
            Close receipt preview
          </button>
        )}
      </div>
    </main>
  );
}
