import { ReactNode } from "react";
import { CampaignSidebar } from "@/client/components/sidebar/CampaignSidebar";
import { CampaignFooter } from "@/client/components/footer/CampaignFooter";
import { CampaignCreationProvider } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";

// No "use client" here
export default async function CampaignCreationLayout({
  children,
  params, // <-- Receive params as a prop
}: {
  children: ReactNode;
  params: Promise<{ campaignId: string }>; // <-- Define the type for params
}) {
  // Now, you can access campaignId directly from the prop
  const { campaignId } = await params;

  return (
    // The provider receives the stable campaignId
    <CampaignCreationProvider campaignId={campaignId}>
      <div className="flex min-h-screen">
        <CampaignSidebar />
        <div className="flex flex-1 flex-col">
          <div className="max-h-[calc(100vh-70px)] w-full overflow-y-auto">
            {children}
          </div>
          <CampaignFooter />
        </div>
      </div>
    </CampaignCreationProvider>
  );
}
