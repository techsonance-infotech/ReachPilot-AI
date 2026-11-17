import { ReactNode } from "react";
import { Sidebar } from "@/client/components/sidebar/Sidebar";
import SuperAdminWorkspaceWarningBar from "@/client/components/super-admin/SuperAdminWorkspaceWarningBar";
import { OnboardingProvider } from "@/client/components/onboarding/OnboardingContext";
import { OnboardingTopBar } from "@/client/components/onboarding/OnboardingTopBar";
import { OnboardingPopup } from "@/client/components/onboarding/OnboardingPopup";

interface LayoutWithSidebarProps {
  children: ReactNode;
}

export function LayoutWithSidebar({ children }: LayoutWithSidebarProps) {
  return (
    <OnboardingProvider>
      <div className="flex">
        <div className="mr-[255px]">
          <Sidebar />
        </div>
        <div className="w-full">
          <SuperAdminWorkspaceWarningBar />
          <OnboardingTopBar />
          {children}
        </div>
      </div>
      <OnboardingPopup />
    </OnboardingProvider>
  );
}
