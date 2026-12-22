import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import DashboardShell from "./DashboardShell";

export const metadata: Metadata = {
  title: "School Management Portal",
  description:
    "Private management dashboard for Great Achievers International Schools.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            minHeight: "100vh",
            color: "#746b80",
            fontSize: "13px",
            background: "#f7f7fb",
          }}
        >
          Loading workspace...
        </div>
      }
    >
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
