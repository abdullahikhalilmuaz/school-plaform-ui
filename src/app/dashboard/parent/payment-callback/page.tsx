"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, XCircle, ArrowRight } from "lucide-react";
import api from "@/lib/api";
import styles from "../portal.module.css";

type VerificationState = "loading" | "success" | "error";

export default function ParentPaymentCallbackPage() {
  const router = useRouter();
  const [state, setState] = useState<VerificationState>("loading");
  const [message, setMessage] = useState(
    "Confirming your payment securely with Paystack...",
  );

  useEffect(() => {
    let active = true;

    const verify = async () => {
      const query = new URLSearchParams(window.location.search);
      const reference = query.get("reference") || query.get("trxref");

      if (!reference) {
        if (active) {
          setState("error");
          setMessage(
            "The payment reference is missing. Please check your payment history.",
          );
        }
        return;
      }

      try {
        const response = await api.get(
          `/parent/payments/verify/${encodeURIComponent(reference)}`,
        );

        if (!active) return;

        setState("success");
        setMessage(
          response.data?.message ||
            "Your payment has been confirmed successfully.",
        );
      } catch (error: any) {
        if (!active) return;

        setState("error");
        setMessage(
          error.response?.data?.message ||
            "We could not confirm this payment. Check your payment history before trying again.",
        );
      }
    };

    verify();

    return () => {
      active = false;
    };
  }, []);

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
                  : "#f2eafd",
            color:
              state === "success"
                ? "#16834b"
                : state === "error"
                  ? "#c03434"
                  : "#7137bd",
          }}
        >
          {state === "loading" && <Loader2 size={30} />}
          {state === "success" && <CheckCircle2 size={32} />}
          {state === "error" && <XCircle size={32} />}
        </div>

        <span className={styles.eyebrow}>PAYSTACK PAYMENT</span>
        <h1 style={{ fontSize: 25, margin: "0 0 12px" }}>
          {state === "loading"
            ? "Verifying payment"
            : state === "success"
              ? "Payment confirmed"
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
          {state === "success"
            ? "View payment history"
            : "Return to school fees"}
          <ArrowRight size={16} />
        </button>
      </section>
    </main>
  );
}
