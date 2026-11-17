import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface SenderPersonaLayoutProps {
  children: ReactNode;
}

export default function SenderPersonaLayout({
  children,
}: SenderPersonaLayoutProps) {
  return (
    <div>
      <TitleHeader
        title="Sender Persona Settings"
        subtext="Manage your sender personas for campaigns"
      />

      {/* Page Content */}
      {children}
    </div>
  );
}
