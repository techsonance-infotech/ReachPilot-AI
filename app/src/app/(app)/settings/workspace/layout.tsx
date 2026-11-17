import { ReactNode } from "react";
import { TitleHeader } from "@/client/components/common/TitleHeader";

interface WorkspaceLayoutProps {
  children: ReactNode;
}

export default function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  return (
    <div>
      {/* Header Section - Moved from WorkspaceSettings */}
      <TitleHeader
        title="Workspace Settings"
        subtext="Manage your workspace details, members, and access control"
        isLine={false}
      />

      {/* Page Content */}
      {children}
    </div>
  );
}
