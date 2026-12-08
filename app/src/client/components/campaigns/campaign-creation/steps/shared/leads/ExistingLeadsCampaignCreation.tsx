"use client";

import { useGenerateCampaign } from "@/client/api/mutations/campaign";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { CampaignLeadListType, CampaignType, campaignType } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ProgressLoaderWithSteps } from "../../../shared/ProgressLoaderWithSteps";

type CampaignCreationWizardProps = {
  listId: string;
  sourceType: CampaignLeadListType;
  url: string | null | undefined;
  companyOverview: string | null | undefined;
  // Freeform campaign fields
  freeformData?: {
    campaignContext: string;
    targetAudience: string;
    sampleSubject: string;
    sampleBody: string;
  };
  // If defined, form is for editing a campaign
  campaignId?: string;
  isView?: boolean;
  isEdit?: boolean;
  onError?: (error: string) => void;
  type?: CampaignType;
};

const getLoadingText = (type: CampaignType | undefined) => {
  if (type === campaignType.Enum["Event"]) {
    return "Generating events campaign...";
  }

  return "Generating campaign...";
};

const generationProgressSteps = [
  {
    title: "Analyzing leads",
    description: "Processing lead information and extracting insights",
    loadingText: "Processing lead data and identifying key characteristics...",
  },
  {
    title: "Generating audience personas",
    description: "Creating targeted profiles based on your leads",
    loadingText:
      "Creating detailed profiles based on lead demographics and behaviors...",
  },
  {
    title: "Creating campaign content",
    description: "Generating personalized copy and messaging",
    loadingText: "Generating personalized messaging and subject lines...",
  },
  {
    title: "Setting up email sequence",
    description: "Building follow-up emails and scheduling",
    loadingText: "Building follow-up emails and optimizing send times...",
  },
  {
    title: "Finishing up",
    description: "Completing campaign setup and optimization",
    loadingText: "Finalizing campaign settings and preparing for launch...",
  },
];

export const ExistingLeadsCampaignCreation = ({
  listId,
  sourceType,
  url,
  companyOverview,
  freeformData,
  campaignId: existingCampaignId,
  isView,
  isEdit,
  onError,
  type,
}: CampaignCreationWizardProps) => {
  const [isGeneratingCampaign, setIsGeneratingCampaign] = useState(false);
  const router = useRouter();

  const [campaignId] = useState(existingCampaignId ?? null);

  const { data: campaign } = useQuery({
    ...campaignApi.single(campaignId!),
    enabled: !!campaignId,
  });

  const { mutateAsync: generateCampaign } = useGenerateCampaign();

  useEffect(() => {
    if (!campaign && !existingCampaignId) {
      generateAndInitializeCampaign();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campaign]);

  const generateAndInitializeCampaign = async () => {
    try {
      setIsGeneratingCampaign(true);
      const campaign = await generateCampaign({
        url: freeformData ? null : url,
        type: type ?? campaignType.Enum["Existing leads"],
        companyOverview: freeformData ? null : companyOverview,
        options: {
          existingLeadInfo: {
            sourceType,
            listId,
          },
          ...(freeformData && { freeformData }),
        },
      });

      router.push(`/campaigns/${campaign.id}/campaign-offer`);

      // Intentionally not setting isGenerating to false since user will be redirected
      // Keeping loading state active prevents UI flicker during navigation to campaign offer page
    } catch (error) {
      if (
        error instanceof Error &&
        (error.message.startsWith("Failed to fetch") ||
          error.message === "fetch failed" ||
          error.message.includes("ERR_CONNECTION_REFUSED") ||
          error.message.includes("ERR_SSL_VERSION_OR_CIPHER_MISMATCH") ||
          error.message.includes("ERR_NAME_NOT_RESOLVED") ||
          error.message === "Page to crawl not found" ||
          error.message.startsWith("Navigation timeout"))
      ) {
        onError?.(`We couldn't navigate to ${url}. Is that the correct URL?`);

        return;
      }

      onError?.(
        "Failed to generate the campaign. Please go back to the previous page and try again.",
      );
      setIsGeneratingCampaign(false);
    }
  };

  return (
    <div
      className={`flex w-full flex-col items-center gap-6 ${isEdit || isView ? "p-8 pb-6 pt-20" : ""}`}>
      <div className="mb-5 w-full max-w-4xl">
        {isGeneratingCampaign && (
          <ProgressLoaderWithSteps
            loadingText={getLoadingText(type)}
            steps={generationProgressSteps}
          />
        )}
      </div>
    </div>
  );
};
