import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface HubspotLayoutProps {
  children: ReactNode;
}

export default function HubspotLayout({ children }: HubspotLayoutProps) {
  return (
    <div>
      <TitleHeader
        title="Hubspot Integration"
        subtext="Connect your Hubspot account to import contacts and sync engagement data"
      />

      {/* Page Content */}
      {children}
    </div>
  );
}
