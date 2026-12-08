"use client";

import { Loader2, Check, AlertCircle } from "lucide-react";
import { genericStatus } from "@reachpilot-ai/db";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";

export function VideoStatus() {
  const {
    data: { campaign },
    loaders: { isGeneratingVideoPreview },
  } = useCampaignCreationContext();

  if (isGeneratingVideoPreview) {
    return (
      <div className="relative z-10 mb-6 rounded-lg border border-indigo-800/50 bg-indigo-900/30 p-4">
        <div className="flex items-center">
          <Loader2 className="mr-3 h-5 w-5 animate-spin text-indigo-400" />
          <div>
            <h4 className="font-medium text-indigo-300">
              Generating video preview
            </h4>
            <p className="text-sm text-indigo-300/70">
              This will take approximately 3 minutes. You can continue setting
              up your campaign.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Early return if the video metadata doesn't exist
  if (!campaign.metadata?.wizard?.steps?.video?.preview) {
    return null;
  }

  if (
    campaign.metadata.wizard.steps.video.preview.status ===
    genericStatus.Values.Success
  ) {
    return (
      <div className="relative z-10 mb-6 rounded-lg border border-blue-800/50 bg-blue-900/30 p-4">
        <div className="flex items-center">
          <Check className="mr-3 h-5 w-5 text-blue-400" />
          <div>
            <h4 className="font-medium text-blue-300">Video preview ready!</h4>
            <p className="text-sm text-blue-300/70">
              Your personalized video preview is ready. You can view it{" "}
              <a
                href={
                  campaign.metadata?.wizard?.steps?.video?.preview
                    ?.landingPageUrl
                }
                target="_blank"
                className="underline">
                here
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (
    campaign.metadata?.wizard?.steps?.video?.preview?.status ===
    genericStatus.Values.Error
  ) {
    return (
      <div className="relative z-10 mb-6 rounded-lg border border-red-800/50 bg-red-900/30 p-4">
        <div className="flex items-center">
          <AlertCircle className="mr-3 h-5 w-5 text-red-400" />
          <div>
            <h4 className="font-medium text-red-300">
              Error generating video preview
            </h4>
            <p className="text-sm text-red-300/70">
              There was an error generating your video preview. Please try again
              by clicking the button below.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
