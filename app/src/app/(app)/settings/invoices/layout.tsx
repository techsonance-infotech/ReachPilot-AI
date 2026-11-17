import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface InvoicesLayoutProps {
  children: ReactNode;
}

export default function InvoicesLayout({ children }: InvoicesLayoutProps) {
  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <div className="flex-1">
        <main className="m-0 px-0 py-0">
          <TitleHeader
            title="Invoices"
            subtext="View and download your past invoices"
          />

          {/* Page Content */}
          {children}
        </main>
      </div>
    </div>
  );
}
