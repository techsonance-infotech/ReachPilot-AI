import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface CustomDomainsLayoutProps {
  children: ReactNode;
}

export default function CustomDomainsLayout({
  children,
}: CustomDomainsLayoutProps) {
  return (
    <div>
      <TitleHeader
        title="Custom Domains"
        subtext="Create and manage custom domains for your workspace."
      />

      {/* Page Content */}
      {children}
    </div>
  );
}
