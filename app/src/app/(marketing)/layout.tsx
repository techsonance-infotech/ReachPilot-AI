import React, { ReactNode } from "react";
import { MarketingNavbar } from "@/client/components/marketing/MarketingNavbar";
import { MarketingFooter } from "@/client/components/marketing/MarketingFooter";
import "./marketing.css";

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="wf-root">
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
      />
      <MarketingNavbar />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
