"use client";

import {
  CampaignCreationContextType,
  useCampaignCreationContext,
} from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { campaignType } from "@reachpilot-ai/db";
import { VideoStep } from "@/client/components/campaigns/campaign-creation/steps/one-click/video/VideoStep";
// import { AccountFitAnalysisStep } from "@/client/components/campaigns/campaign-creation/steps/one-click/account-fit-analysis/AccountFitAnalysisStep";
import { URLStep } from "@/client/components/campaigns/campaign-creation/steps/shared/url/URLStep";
import { CampaignOfferStep } from "@/client/components/campaigns/campaign-creation/steps/one-click/campaign-offer/CampaignOfferStep";
// import { LeadFitAnalysisStep } from "./steps/one-click/lead-fit-analysis/LeadFitAnalysisStep";
import { SenderPersonasStep } from "@/client/components/campaigns/campaign-creation/steps/shared/sender-personas/SenderPersonasStep";
import LaunchCampaignStep from "@/client/components/campaigns/campaign-creation/steps/launch-campaign/LaunchCampaignStep";
// import EmailPrompt from "@/client/components/common/campaign/EmailPrompt";
import { EmailSequenceStep } from "./steps/one-click/email/EmailSequenceStep";
import { ExistingLeadsCampaignCreationStep } from "./steps/existing-leads/ExistingLeadsCampaignCreationStep";
import { AccountSearchAnalysisStep } from "./steps/one-click/account-search-analysis/AccountSearchAnalysisStep";
import { LeadSearchStep } from "./steps/shared/lead-search/LeadSearchStep";
import { EmailTestingStepWrapper as AbTestingStepWrapper } from "./ab-testing/EmailTestingStepWrapper";
import { ABMCampaignCreationStep } from "./steps/abm/ABMCampaignCreationStep";
import { ResponseHandlingStep } from "./steps/response-handling/ResponseHandlingStep";
import { LinkedInSequenceStep } from "./steps/linkedin/LinkedInSequenceStep";
import { EmailQAStep } from "./steps/one-click/email-qa/EmailQAStep";
import { EventLeadsCampaignCreationStep } from "./steps/event/EventLeadsCampaignCreationStep";
import { CampaignType } from "@reachpilot-ai/db/src/types/knex";
import { LinkedInCampaignCreationStep } from "./steps/linkedin/LinkedInCampaignCreationStep";
import { LinkedInIntentCreationStep } from "./steps/linkedin/LinkedInIntentCreationStep";
import { isIntentCampaign, isLinkedInCampaignType } from "@reachpilot-ai/db";

type CampaignCreationProps = {
  campaignId: string;
};

export function CampaignCreation({
  campaignId: _campaignId,
}: CampaignCreationProps) {
  return <CampaignCreationRenderer />;
}

function CampaignCreationRenderer() {
  const {
    data: { campaign },
  } = useCampaignCreationContext();

  if (isIntentCampaign(campaign.type)) {
    return <LinkedInIntentCreationStep />;
  }

  if (isLinkedInCampaignType(campaign.type)) {
    return <OneClickLinkedCampaignCreationRenderer />;
  }

  if (campaign.type === campaignType.Values.Event) {
    return <EventCampaignCreationRenderer />;
  }

  return <OneClickCampaignCreationRenderer />;
}

function OneClickCampaignCreationRenderer() {
  const {
    data: { campaign },
    wizard: { currentStep },
  } = useCampaignCreationContext();

  switch (currentStep) {
    case "campaign":
      return <CampaignRegenerationStep campaign={campaign} />;
    case "video-emails":
      return <VideoStep />;
    case "account-search-analysis":
      return <AccountSearchAnalysisStep />;
    // case "account-fit-analysis":
    //   return <AccountFitAnalysisStep />;
    case "campaign-offer":
      return <CampaignOfferStep />;
    case "sender-personas":
      return <SenderPersonasStep />;
    case "lead-search":
      return <LeadSearchStep />;
    // case "buyer-personas":
    //   return <BuyerPersonasStep />;
    // case "lead-fit-analysis":
    //   return <LeadFitAnalysisStep />;
    case "email-sequence":
      return <EmailSequenceStep />;
    case "response-handling":
      return <ResponseHandlingStep />;
    case "launch-campaign":
      return <LaunchCampaignStep />;
    case "email-qa":
      return <EmailQAStep />;
    case "email-testing":
      return <AbTestingStepWrapper />;
    default:
      return <></>;
  }
}

function EventCampaignCreationRenderer() {
  const {
    data: { campaign },
    wizard: { currentStep },
  } = useCampaignCreationContext();

  switch (currentStep) {
    case "campaign":
      return <CampaignRegenerationStep campaign={campaign} />;
    case "video-emails":
      return <VideoStep />;
    case "account-search-analysis":
      return <AccountSearchAnalysisStep />;
    case "campaign-offer":
      return <CampaignOfferStep />;
    case "sender-personas":
      return <SenderPersonasStep />;
    case "lead-search":
      return <LeadSearchStep />;
    case "email-sequence":
      return <EmailSequenceStep />;
    case "response-handling":
      return <ResponseHandlingStep />;
    case "launch-campaign":
      return <LaunchCampaignStep />;
    case "email-qa":
      return <EmailQAStep />;
    case "email-testing":
      return <AbTestingStepWrapper />;
    default:
      return <></>;
  }
}
function OneClickLinkedCampaignCreationRenderer() {
  const {
    data: { campaign },
    wizard: { currentStep },
  } = useCampaignCreationContext();

  switch (currentStep) {
    case "campaign":
      return <CampaignRegenerationStep campaign={campaign} />;
    case "account-search-analysis":
      return <AccountSearchAnalysisStep />;
    case "campaign-offer":
      return <CampaignOfferStep />;
    case "sender-personas":
      return <SenderPersonasStep />;
    case "lead-search":
      return <LeadSearchStep />;
    case "ab-testing":
      return <AbTestingStepWrapper />;
    case "linkedin-sequence":
      return <LinkedInSequenceStep />;
    case "response-handling":
      return <ResponseHandlingStep />;
    case "launch-campaign":
      return <LaunchCampaignStep />;
    case "email-testing":
      return;
    default:
      return <></>;
  }
}

const CampaignRegenerationStep = ({
  campaign,
}: {
  campaign: CampaignCreationContextType["data"]["campaign"];
}) => {
  switch (campaign.type) {
    case campaignType.Values["Existing leads"]:
      return <ExistingLeadsCampaignCreationStep />;

    case campaignType.Values["One click"]:
      return <URLStep campaignType={campaignType.Values["One click"]} />;

    case campaignType.Values.Event:
      return <EventLeadsCampaignCreationStep />;

    case campaignType.Values.ABM:
      return <ABMCampaignCreationStep />;

    case campaignType.Values["LinkedIn"]:
      return (
        <LinkedInCampaignCreationStep campaignType={CampaignType.LinkedIn} />
      );

    case campaignType.Values["LinkedIn Sales Navigator"]:
      return (
        <LinkedInCampaignCreationStep
          campaignType={CampaignType.LinkedInSalesNavigator}
        />
      );

    case campaignType.Values["LinkedIn Basic Search"]:
      return (
        <LinkedInCampaignCreationStep
          campaignType={CampaignType.LinkedInBasicSearch}
        />
      );

    case campaignType.Values["LinkedIn CSV Upload"]:
      return (
        <LinkedInCampaignCreationStep
          campaignType={CampaignType.LinkedInCsvUpload}
        />
      );
    case campaignType.Values["LinkedIn Post Engagement"]:
      return (
        <LinkedInCampaignCreationStep
          campaignType={CampaignType.LinkedInPostEngagement}
        />
      );

    default:
      return <URLStep campaignType={campaignType.Values["One click"]} />;
  }
};
