import type { ReactNode } from "react";
import PublicHeader from "@/components/PblicHeader";
import PublicFooter from "@/components/PublicFooter";

export default function PublicSiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <>
      <PublicHeader />
      {children}
      <PublicFooter />
    </>
  );
}
