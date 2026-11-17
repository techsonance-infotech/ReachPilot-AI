import { ReactNode } from "react";

interface CompanyLayoutProps {
  children: ReactNode;
}

export default function CompanyLayout({ children }: CompanyLayoutProps) {
  return (
    <div>
      {/* Header Section - Moved from CompanyForm */}
      <div className="relative min-h-[184px] w-full bg-[#050507] px-8 pb-4 pt-6">
        <h1 className="text-gradient text-4xl font-bold">Company Settings</h1>
        <p className="text-md mt-2 max-w-[90%] font-normal leading-relaxed tracking-tight text-zinc-400">
          Manage your company details and information
        </p>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}
