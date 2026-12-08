import { campaignType } from "@reachpilot-ai/db";
import { CampaignCreationHeader } from "../../CampaignCreationHeader";
import { LeadCampaignCreationForm } from "../shared/leads/LeadCampaignCreationForm";

export function EventLeadsCampaignCreationStep() {
  return (
    <div className="flex flex-col gap-8 p-8 pb-6 pt-16">
      <CampaignCreationHeader
        title="Create Events & Webinars Campaign with Your Own Leads"
        subtext="Generate a personalized event campaign using your existing leads from
            various sources."
      />
      <LeadCampaignCreationForm type={campaignType.Enum.Event} />
    </div>
  );
}
