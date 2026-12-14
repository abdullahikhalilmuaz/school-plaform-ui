"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  XCircle,
  ArrowRight,
  Clock3,
  RefreshCw,
} from "lucide-react";
import api from "@/lib/api";
import styles from "../portal.module.css";

type VerificationState = "loading" | "pending" | "success" | "error";

export default function ParentPaymentCallbackPage() {
  const router = useRouter();
  const [state, setState] = useState<VerificationState>("loading");
  const [message, setMessage] = useState(
    "Confirming your payment securely with Paystack...",
  );
  const [attempt, setAttempt] = useState(0);

  const verify = useCallback(async (active: () => boolean) => {
    const query = new URLSearchParams(window.location.search);
    const reference = query.get("reference") || query.get("trxref");

    if (!reference) {
      if (active()) {
        setState("error");
        setMessage(
          "The payment reference is missing. Please check your payment history.",
        );
      }
      return;
    }

    if (active()) {
      setState("loading");
      setMessage("Confirming your payment securely with Paystack...");
    }

    try {
      const response = await api.get(
        `/parent/payments/verify/${encodeURIComponent(reference)}`,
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
            "Paystack has not confirmed this payment yet. Do not start another payment. Check the payment status again or review your payment history.",
        );
        return;
      }

      setState("success");
      setMessage(
        response.data?.message ||
          "Your payment has been confirmed successfully.",
      );
    } catch (error: any) {
      if (!active()) return;
      setState("error");
      setMessage(
        error.response?.data?.message ||
          "We could not confirm this payment. Check your payment history before trying again.",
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

  const retry = () => setAttempt((current) => current + 1);

  return (
    <main
      className={styles.page}
      style={{
        minHeight: "75vh",
        display: "grid",
        placeItems: "center",
      }}
    >
      <section
        className={styles.panel}
        style={{
          width: "100%",
          maxWidth: 520,
          textAlign: "center",
          padding: 38,
        }}
      >
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: 22,
            display: "grid",
            placeItems: "center",
            margin: "0 auto 20px",
            background:
              state === "success"
                ? "#e8f7ef"
                : state === "error"
                  ? "#fff0f0"
                  : state === "pending"
                    ? "#fff7e6"
                    : "#f2eafd",
            color:
              state === "success"
                ? "#16834b"
                : state === "error"
                  ? "#c03434"
                  : state === "pending"
                    ? "#9a6700"
                    : "#7137bd",
          }}
        >
          {state === "loading" && <Loader2 size={30} />}
          {state === "success" && <CheckCircle2 size={32} />}
          {state === "error" && <XCircle size={32} />}
          {state === "pending" && <Clock3 size={32} />}
        </div>

        <span className={styles.eyebrow}>PAYSTACK PAYMENT</span>
        <h1 style={{ fontSize: 25, margin: "0 0 12px" }}>
          {state === "loading"
            ? "Verifying payment"
            : state === "success"
              ? "Payment confirmed"
              : state === "pending"
                ? "Payment still processing"
                : "Payment not confirmed"}
        </h1>

        <p
          style={{
            color: "#888194",
            fontSize: 13,
            lineHeight: 1.8,
            margin: "0 auto 25px",
            maxWidth: 390,
          }}
        >
          {message}
        </p>

        {(state === "pending" || state === "error") && (
          <button
            className={styles.secondaryButton}
            style={{ margin: "0 auto 12px" }}
            onClick={retry}
          >
            <RefreshCw size={15} /> Check payment status again
          </button>
        )}

        <button
          className={styles.primaryButton}
          style={{ margin: "0 auto" }}
          disabled={state === "loading"}
          onClick={() =>
            router.replace(
              state === "success"
                ? "/dashboard/parent/payments"
                : "/dashboard/parent/fees",
            )
          }
        >
          {state === "success" ? "View payment history" : "Return to school fees"}
          <ArrowRight size={16} />
        </button>
      </section>
    </main>
  );
}
