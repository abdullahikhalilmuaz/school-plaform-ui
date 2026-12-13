"use client";

import { Printer } from "lucide-react";

interface ReceiptSchool {
  name: string;
  code?: string;
}

interface ReceiptStudent {
  firstName: string;
  lastName: string;
  admissionNumber: string;
}

interface ReceiptInvoice {
  invoiceNumber: string;
  studentId: ReceiptStudent | string;
  academicSession: string;
  term: string;
  totalAmount: number;
  amountPaid: number;
  balance: number;
}

interface ReceiptPayment {
  _id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  channel?: string;
  gateway?: "paystack" | "manual";
  paymentMethod?: "cash" | "bank_transfer" | "pos" | "cheque" | "other";
  receiptNumber?: string;
  notes?: string;
  paidAt?: string;
  createdAt: string;
  initiatedBy?: { name: string; email: string } | string;
}

interface PaymentReceiptProps {
  school: ReceiptSchool;
  invoice: ReceiptInvoice;
  payment: ReceiptPayment;
}

const money = (kobo: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format((Number(kobo) || 0) / 100);

const dateLabel = (value?: string) => {
  const date = value ? new Date(value) : new Date();

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleString("en-NG", {
        dateStyle: "medium",
        timeStyle: "short",
      });
};

export default function PaymentReceipt({
  school,
  invoice,
  payment,
}: PaymentReceiptProps) {
  const student =
    typeof invoice.studentId === "object"
      ? `${invoice.studentId.firstName} ${invoice.studentId.lastName}`
      : "Student record";

  const admissionNumber =
    typeof invoice.studentId === "object"
      ? invoice.studentId.admissionNumber
      : "—";

  const method =
    payment.gateway === "manual"
      ? (payment.paymentMethod || payment.channel || "other").replaceAll(
          "_",
          " ",
        )
      : `Paystack${payment.channel ? ` · ${payment.channel}` : ""}`;

  const receiptNumber = payment.receiptNumber || payment.reference;

  const recordedBy =
    typeof payment.initiatedBy === "object"
      ? payment.initiatedBy?.name || "Great Achievers Accounts"
      : "Great Achievers Accounts";

  return (
    <>
      <button
        type="button"
        className="receipt-print-trigger"
        onClick={() => window.print()}
        title="Print payment receipt"
      >
        <Printer size={15} />
        Print receipt
      </button>

      <section className="payment-receipt-print" aria-label="Payment receipt">
        <div className="receipt-topline">
          <div className="receipt-brand-mark">GA</div>

          <div className="receipt-school">
            <h1>{school.name || "Great Achievers International Schools"}</h1>
            <p>OFFICIAL PAYMENT RECEIPT</p>
            {school.code && <small>School code: {school.code}</small>}
          </div>

          <div className="receipt-paid-stamp">PAID</div>
        </div>

        <div className="receipt-number-row">
          <div>
            <span>Receipt number</span>
            <strong>{receiptNumber}</strong>
          </div>
          <div>
            <span>Date received</span>
            <strong>{dateLabel(payment.paidAt || payment.createdAt)}</strong>
          </div>
        </div>

        <h2>Student information</h2>

        <div className="receipt-info-grid">
          <div>
            <span>Student name</span>
            <strong>{student}</strong>
          </div>
          <div>
            <span>Admission number</span>
            <strong>{admissionNumber}</strong>
          </div>
          <div>
            <span>Invoice number</span>
            <strong>{invoice.invoiceNumber}</strong>
          </div>
          <div>
            <span>Academic period</span>
            <strong>
              {invoice.academicSession} · {invoice.term}
            </strong>
          </div>
        </div>

        <h2>Payment details</h2>

        <div className="receipt-info-grid">
          <div>
            <span>Payment method</span>
            <strong className="receipt-capitalize">{method}</strong>
          </div>
          <div>
            <span>Payment status</span>
            <strong className="receipt-capitalize">{payment.status}</strong>
          </div>
          <div>
            <span>Transaction reference</span>
            <strong className="receipt-reference">{payment.reference}</strong>
          </div>
          <div>
            <span>Recorded by</span>
            <strong>{recordedBy}</strong>
          </div>
        </div>

        <div className="receipt-amount">
          <span>Amount received</span>
          <strong>{money(payment.amount)}</strong>
        </div>

        <div className="receipt-balance-grid">
          <div>
            <span>Invoice total</span>
            <strong>{money(invoice.totalAmount)}</strong>
          </div>
          <div>
            <span>Total paid to date</span>
            <strong>{money(invoice.amountPaid)}</strong>
          </div>
          <div>
            <span>Outstanding balance</span>
            <strong>{money(invoice.balance)}</strong>
          </div>
        </div>

        {payment.notes && (
          <div className="receipt-notes">
            <span>Notes</span>
            <p>{payment.notes}</p>
          </div>
        )}

        <div className="receipt-footer">
          <strong>Thank you for your payment.</strong>
          <p>
            This is a computer-generated receipt. Please retain it for your
            records.
          </p>
          <small>Great Achievers School Management Platform</small>
        </div>
      </section>

      <style jsx global>{`
        .receipt-print-trigger {
          display: inline-flex !important;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 10px;
          border: 1px solid #c4b5fd;
          background: #f5f0ff;
          color: #6d28d9;
          border-radius: 8px;
          padding: 9px 13px;
          font: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          visibility: visible;
        }

        .receipt-print-trigger:hover {
          background: #ede5ff;
        }

        .payment-receipt-print {
          display: none;
        }

        @media print {
          @page {
            size: A4;
            margin: 16mm;
          }

          body * {
            visibility: hidden !important;
          }

          .payment-receipt-print,
          .payment-receipt-print * {
            visibility: visible !important;
          }

          .payment-receipt-print {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            color: #171323 !important;
            background: white !important;
            font-family: Arial, Helvetica, sans-serif !important;
            font-size: 12px !important;
            box-sizing: border-box !important;
          }

          .receipt-print-trigger {
            display: none !important;
          }

          .receipt-topline {
            display: flex;
            align-items: center;
            gap: 14px;
            border-bottom: 2px solid #7c3aed;
            padding-bottom: 18px;
          }

          .receipt-brand-mark {
            width: 48px;
            height: 48px;
            display: grid;
            place-items: center;
            border-radius: 12px;
            background: #7c3aed !important;
            color: white !important;
            font-size: 18px;
            font-weight: 800;
            print-color-adjust: exact;
          }

          .receipt-school {
            flex: 1;
          }

          .receipt-school h1 {
            margin: 0 0 5px;
            font-size: 19px;
          }

          .receipt-school p {
            margin: 0 0 4px;
            color: #6d28d9;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 1.5px;
          }

          .receipt-school small {
            color: #716b7c;
          }

          .receipt-paid-stamp {
            border: 2px solid #15803d;
            color: #15803d;
            border-radius: 6px;
            padding: 7px 12px;
            font-size: 15px;
            font-weight: 900;
            transform: rotate(-8deg);
          }

          .receipt-number-row {
            display: flex;
            justify-content: space-between;
            gap: 20px;
            padding: 18px 0;
            border-bottom: 1px solid #e7e2ed;
          }

          .receipt-number-row div,
          .receipt-info-grid div,
          .receipt-balance-grid div {
            display: flex;
            flex-direction: column;
            gap: 5px;
          }

          .receipt-number-row span,
          .receipt-info-grid span,
          .receipt-balance-grid span,
          .receipt-amount span,
          .receipt-notes span {
            color: #746d7f;
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }

          .receipt-number-row strong,
          .receipt-info-grid strong,
          .receipt-balance-grid strong {
            font-size: 12px;
          }

          .payment-receipt-print h2 {
            margin: 22px 0 12px;
            color: #4c1d95;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 0.8px;
          }

          .receipt-info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px 24px;
            padding-bottom: 18px;
            border-bottom: 1px solid #e7e2ed;
          }

          .receipt-capitalize {
            text-transform: capitalize;
          }

          .receipt-reference {
            overflow-wrap: anywhere;
          }

          .receipt-amount {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin: 22px 0;
            padding: 18px 20px;
            border-radius: 8px;
            background: #f4efff !important;
            border: 1px solid #e2d5fb;
            print-color-adjust: exact;
          }

          .receipt-amount strong {
            color: #5b21b6;
            font-size: 25px;
          }

          .receipt-balance-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 14px;
            padding: 15px 0;
            border-top: 1px solid #e7e2ed;
            border-bottom: 1px solid #e7e2ed;
          }

          .receipt-notes {
            margin-top: 18px;
          }

          .receipt-notes p {
            margin: 6px 0 0;
            white-space: pre-wrap;
          }

          .receipt-footer {
            margin-top: 42px;
            padding-top: 16px;
            border-top: 1px dashed #b9afc7;
            text-align: center;
          }

          .receipt-footer strong {
            color: #4c1d95;
            font-size: 14px;
          }

          .receipt-footer p {
            margin: 7px 0;
            color: #716b7c;
            font-size: 10px;
          }

          .receipt-footer small {
            color: #8b8494;
            font-size: 9px;
          }
        }
      `}</style>
    </>
  );
}
