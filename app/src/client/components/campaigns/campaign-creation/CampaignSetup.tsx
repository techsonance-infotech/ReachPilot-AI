"use client";

import { URLStep } from "@/client/components/campaigns/campaign-creation/steps/shared/url/URLStep";
import { CampaignSidebar } from "@/client/components/sidebar/CampaignSidebar";
import { formContent } from "@/client/config/campaignCreation";
import { campaignType } from "@reachpilot-ai/db";
import { CampaignType } from "@reachpilot-ai/db/src/types/knex";
import { useSearchParams } from "next/navigation";
import { ExistingLeadsCampaignCreationStep } from "./steps/existing-leads/ExistingLeadsCampaignCreationStep";
import { EventLeadsCampaignCreationStep } from "./steps/event/EventLeadsCampaignCreationStep";
import { ProductLeadsCampaignCreationStep } from "./steps/product/ProductLeadsCampaignCreationStep";
import { LinkedInCampaignCreationStep } from "./steps/linkedin/LinkedInCampaignCreationStep";
import { LinkedInLeadsCampaignCreationStep } from "./steps/linkedin/LinkedInLeadsCampaignCreationStep";
import { LinkedInIntentCreationStep } from "./steps/linkedin/LinkedInIntentCreationStep";

export function CampaignSetup() {
  return (
    <>
      <CampaignSidebar />
      <div className="max-h-[calc(100vh-70px)] w-full overflow-y-auto">
        <CampaignCreationFirstStep />
      </div>
    </>
  );
}

// This component is used to render the first step of the campaign creation process, based on the type of campaign
function CampaignCreationFirstStep() {
  const searchParams = useSearchParams();
  const type = searchParams?.get("type") ?? campaignType.Values["One click"];
  const leadSource = searchParams?.get("leadSource") ?? "platform";

  if (type === campaignType.Values["One click"]) {
    return <URLStep campaignType={type} />;
  }

  if (type === campaignType.Values["Existing leads"]) {
    return <ExistingLeadsCampaignCreationStep />;
  }

  if (type === campaignType.Values["Event"] && leadSource === "platform") {
    return (
      <URLStep
        campaignType={type}
        title="Create Event Promotion Campaign"
        subtext="Set up a promotional campaign to drive registrations for your webinar or in-person event."
        formContent={formContent[type]}
      />
    );
  }

  if (type === campaignType.Values["Event"] && leadSource === "user") {
    return <EventLeadsCampaignCreationStep />;
  }

  if (type === campaignType.Values["Product"] && leadSource === "platform") {
    return (
      <URLStep
        campaignType={type}
        title="Create 1-click product marketing drip campaign"
        subtext=""
      />
    );
  }

  if (type === campaignType.Values["Product"] && leadSource === "user") {
    return <ProductLeadsCampaignCreationStep />;
  }

  if (type === campaignType.Values.ABM) {
    return (
      <URLStep
        campaignType={type}
        title="Create Account-Based Marketing Campaign"
        subtext="Target specific companies with personalized outreach using company domain lists."
      />
    );
  }

  if (type === campaignType.Values["LinkedIn"] && leadSource === "platform") {
    return (
      <LinkedInCampaignCreationStep
        campaignType={type as CampaignType.LinkedIn}
      />
    );
  }

  if (type === campaignType.Values["LinkedIn"] && leadSource === "user") {
    return <LinkedInLeadsCampaignCreationStep />;
  }

  if (type === campaignType.Values["LinkedIn Basic Search"]) {
    return (
      <LinkedInCampaignCreationStep
        campaignType={type as CampaignType.LinkedInBasicSearch}
      />
    );
  }

  if (type === campaignType.Values["LinkedIn Post Engagement"]) {
    return (
      <LinkedInCampaignCreationStep
        campaignType={type as CampaignType.LinkedInPostEngagement}
      />
    );
  }

  if (type === campaignType.Values.LINKEDIN_INTENT_SEARCH) {
    return <LinkedInIntentCreationStep />;
  }

  if (type === campaignType.Values["LinkedIn Sales Navigator"]) {
    return (
      <LinkedInCampaignCreationStep
        campaignType={type as CampaignType.LinkedInSalesNavigator}
      />
    );
  }

  if (type === campaignType.Values["LinkedIn CSV Upload"]) {
    return (
      <LinkedInCampaignCreationStep
        campaignType={type as CampaignType.LinkedInCsvUpload}
        title="Create LinkedIn Campaign with Your Own Leads"
      />
    );
  }

  if (type === campaignType.Values["Trigger-Based"]) {
    return (
      <URLStep
        campaignType={type}
        title="Create Trigger Based Campaign"
        subtext="Set up automated triggers to control and optimize your campaign outreach based on engagement metrics."
      />
    );
  }

  // If the type is not supported, return null
  return null;
}
