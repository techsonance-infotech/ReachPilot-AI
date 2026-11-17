"use client";

import HeroImage from "@/client/components/campaigns/campaign-video/HeroImage";
import { LayoutProps } from "@/types";

function Layout({ children }: LayoutProps) {
  return (
    <div className="h-[100dvh] w-[100dvw]">
      <HeroImage />

      <div className="chakra-2xl:max-w-[90rem] mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-20 py-12">
        {children}
      </div>
    </div>
  );
}

export default Layout;
