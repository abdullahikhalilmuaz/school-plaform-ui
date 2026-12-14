"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  XCircle,
  Clock3,
  RefreshCw,
} from "lucide-react";
import api from "@/lib/api";
import styles from "../finance.module.css";

type VerificationState = "loading" | "pending" | "success" | "error";

export default function PaymentCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState(
    "Confirming your payment with Paystack...",
  );
  const [state, setState] = useState<VerificationState>("loading");
  const [attempt, setAttempt] = useState(0);

  const verify = useCallback(async (active: () => boolean) => {
    const query = new URLSearchParams(window.location.search);
    const reference = query.get("reference") || query.get("trxref");
    const schoolId = sessionStorage.getItem("ga_payment_school_id");

    if (!reference || !schoolId) {
      if (active()) {
        setState("error");
        setMessage(
          "Payment reference or school session is missing. Return to Finance and check the invoice payment history.",
        );
      }
      return;
    }

    if (active()) {
      setState("loading");
      setMessage("Confirming your payment with Paystack...");
    }

    try {
      const response = await api.get(
        `/payments/verify/${encodeURIComponent(reference)}`,
        { headers: { "x-school-id": schoolId } },
      );

      if (!active()) return;

      const paymentStatus = String(
        response.data?.payment?.status || response.data?.status || "",
      ).toLowerCase();
      const isPending =
        response.status === 202 ||
        paymentStatus === "pending" ||
        response.data?.success === false;

      if (isPending) {
        setState("pending");
        setMessage(
          response.data?.message ||
            "Paystack has not confirmed this payment yet. Do not initiate another payment. Check again later or review the invoice payment history.",
        );
        return;
      }

      setState("success");
      setMessage(
        response.data?.message ||
          "Payment confirmed. The invoice has been updated.",
      );
      sessionStorage.removeItem("ga_payment_school_id");
    } catch (error: any) {
      if (!active()) return;
      setState("error");
      setMessage(
        error?.response?.data?.message ||
          "We could not confirm this payment yet. Check the invoice payment history before attempting another payment.",
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void verify(() => active);

    return () => {
      active = false;
    };
  }, [verify, attempt]);

  return (
    <main
      className={styles.loading}
      style={{
        minHeight: "100vh",
        flexDirection: "column",
        padding: 24,
        textAlign: "center",
      }}
    >
      {state === "loading" && <Loader2 className={styles.spinner} size={38} />}
      {state === "success" && <CheckCircle2 size={42} color="#16834b" />}
      {state === "error" && <XCircle size={42} color="#c03434" />}
      {state === "pending" && <Clock3 size={42} color="#9a6700" />}
      <h1 style={{ fontSize: 22, color: "#182033" }}>
        {state === "success"
          ? "Payment confirmed"
          : state === "error"
            ? "Payment not confirmed"
            : state === "pending"
              ? "Payment still processing"
              : "Verifying payment"}
      </h1>
      <p style={{ maxWidth: 480, lineHeight: 1.7 }}>{message}</p>

      {(state === "pending" || state === "error") && (
        <button
          className={styles.secondaryButton}
          onClick={() => setAttempt((current) => current + 1)}
        >
          <RefreshCw size={15} /> Check payment status again
        </button>
      )}

      <button
        className={styles.primaryButton}
        disabled={state === "loading"}
        onClick={() => router.replace("/dashboard/finance")}
      >
        Return to Finance
      </button>
    </main>
  );
}
