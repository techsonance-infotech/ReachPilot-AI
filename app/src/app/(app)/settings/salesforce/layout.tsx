import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface SalesforceLayoutProps {
  children: ReactNode;
}

export default function SalesforceLayout({ children }: SalesforceLayoutProps) {
  return (
    <div>
      <TitleHeader
        title="Salesforce Integration"
        subtext="Connect your Salesforce account to import contacts and sync engagement data"
        titleClassName="text-gradient-up"
      />

      {/* Page Content */}
      {children}
    </div>
  );
}
