import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface SuppressionListsLayoutProps {
  children: ReactNode;
}

export default function SuppressionListsLayout({
  children,
}: SuppressionListsLayoutProps) {
  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <main className="m-0 w-full px-0 py-0">
        <div className="flex flex-col items-center">
          <TitleHeader
            title="Suppression Lists"
            subtext="Exclude specific domains and email addresses from all campaigns in your workspace"
          />

          {/* Page Content */}
          {children}
        </div>
      </main>
    </div>
  );
}
