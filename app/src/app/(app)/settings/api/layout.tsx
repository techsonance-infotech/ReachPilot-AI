import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface ApiLayoutProps {
  children: ReactNode;
}

export default function ApiLayout({ children }: ApiLayoutProps) {
  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <main className="m-0 px-0 py-0">
        <div>
          <TitleHeader
            title="API Tokens"
            subtext="Create and manage API tokens for accessing the email campaign API"
          />

          {/* Page Content */}
          {children}
        </div>
      </main>
    </div>
  );
}
