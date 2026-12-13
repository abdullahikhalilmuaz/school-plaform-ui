"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import api from "@/lib/api";
import styles from "../finance.module.css";

export default function PaymentCallbackPage() {
  const router = useRouter();
   const [message, setMessage] = useState("Confirming your payment with Paystack...");
  const [state, setState] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const query = new URLSearchParams(window.location.search);
      const reference = query.get("reference") || query.get("trxref");
      const schoolId = sessionStorage.getItem("ga_payment_school_id");
      if (!reference || !schoolId) {
        setState("error");
        setMessage("Payment reference or school session is missing. Return to Finance and check the invoice payment history.");
        return;
      }
      try {
        const response = await api.get(`/payments/verify/${encodeURIComponent(reference)}`, {
          headers: { "x-school-id": schoolId },
        });
        if (!active) return;
        setState("success");
        setMessage(response.data?.message || "Payment confirmed. The invoice has been updated.");
        sessionStorage.removeItem("ga_payment_school_id");
      } catch (error: any) {
        if (!active) return;
        setState("error");
        setMessage(error?.response?.data?.message || "We could not confirm this payment yet. Check the invoice payment history before attempting another payment.");
      }
    };
    verify();
    return () => { active = false; };
  }, []);

  return (
    <main className={styles.loading} style={{ minHeight: "100vh", flexDirection: "column", padding: 24, textAlign: "center" }}>
      {state === "loading" && <Loader2 className={styles.spinner} size={38} />}
      {state === "success" && <CheckCircle2 size={42} color="#16834b" />}
      {state === "error" && <XCircle size={42} color="#c03434" />}
      <h1 style={{ fontSize: 22, color: "#182033" }}>{state === "success" ? "Payment confirmed" : state === "error" ? "Payment not confirmed" : "Verifying payment"}</h1>
      <p style={{ maxWidth: 480, lineHeight: 1.7 }}>{message}</p>
      <button className={styles.primaryButton} onClick={() => router.replace("/dashboard/finance")}>Return to Finance</button>
    </main>
  );
}
