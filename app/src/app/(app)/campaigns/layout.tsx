import { ReactNode } from "react";

interface CampaignsLayoutProps {
  children: ReactNode;
}

export default function CampaignsLayout({ children }: CampaignsLayoutProps) {
  return (
    <div>
      {/* Header Section - Moved from page.tsx for better performance */}
      <div className="relative min-h-[120px] w-full bg-[#050507] px-8 pb-2 pt-6">
        <h1 className="text-gradient-up text-4xl font-black tracking-tight">
          Campaigns
        </h1>
        <p className="mt-3 text-[16px] text-white">
          Start a new campaign or manage an existing one
        </p>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}
