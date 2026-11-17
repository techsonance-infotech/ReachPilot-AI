"use client";

import { Button } from "@/client/components/ui/button";
import {
  AlertCircle,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Save,
} from "lucide-react";
import { useState, useCallback, useRef } from "react";
import { useCampaignCreationContext } from "../campaigns/campaign-creation/CampaignCreationContext";
import { campaignType } from "@instasdr/db";
import {
  campaignTypeConfigs as _campaignTypeConfigs,
  getCampaignSteps,
} from "@/client/components/campaigns/campaign-creation/campaignSteps";

export function CampaignFooter() {
  const [hasUpdatedCampaign, setHasUpdatedCampaign] = useState(false);
  const savingRef = useRef(false);

  const context = useCampaignCreationContext({ strictCampaign: false });

  // Safely access context values - must call hooks before any conditionals
  const onClickSaveAsDraft = context?.mutations?.onClickSaveAsDraft;
  const isUpdatingCampaign = context?.loaders?.isUpdatingCampaign || false;

  // Implement debounced save function using useCallback (BEFORE any conditionals)
  const onClickSaveCampaign = useCallback(async () => {
    // Exit if no context or already saving
    if (!onClickSaveAsDraft || savingRef.current || isUpdatingCampaign) {
      return;
    }

    savingRef.current = true;
    try {
      await onClickSaveAsDraft();
      setHasUpdatedCampaign(true);

      setTimeout(() => {
        setHasUpdatedCampaign(false);
      }, 2000);
    } finally {
      savingRef.current = false;
    }
  }, [onClickSaveAsDraft, isUpdatingCampaign]);

  // Early return if no context
  if (!context) {
    return (
      <footer className="fixed bottom-0 left-0 z-10 flex w-full items-center justify-center space-x-2 bg-black p-4 pl-[250px] text-white"></footer>
    );
  }

  const {
    data: { campaign },
    errors: { campaignUpdate: campaignUpdateError },
    wizard: { currentStep, goToPreviousStep, goToNextStep },
    state: { isViewOnly },
  } = context;

  const campaignSteps = getCampaignSteps(
    campaign.type || campaignType.Values["One click"],
    campaign.is_freeform_campaign || false,
  );

  const activeIndex = campaignSteps.findIndex(
    (item) => currentStep === item.href,
  );

  const prevStep = activeIndex > 0 ? campaignSteps[activeIndex - 1] : null;
  const nextStep =
    activeIndex < campaignSteps.length - 1
      ? campaignSteps[activeIndex + 1]
      : null;

  return (
    <footer className="fixed bottom-0 left-0 z-10 flex w-full items-center justify-center space-x-2 bg-black p-4 pl-[250px] text-white">
      <div className="flex w-full max-w-[800px] items-center justify-between">
        {prevStep && (
          <Button
            variant="outline"
            className="border-zinc-700/60 bg-zinc-800 bg-opacity-90 text-zinc-300 shadow-md hover:bg-zinc-700 hover:text-white"
            onClick={goToPreviousStep}
            disabled={isUpdatingCampaign}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            Back to {prevStep?.title}
          </Button>
        )}

        {!isViewOnly && (
          <div className="flex flex-col items-center">
            <div className="relative">
              <Button
                variant="outline"
                className={`border-zinc-700/60 transition-all duration-200 ${
                  hasUpdatedCampaign
                    ? "border-emerald-800/40 bg-emerald-950 text-emerald-300 shadow-md shadow-emerald-900/20"
                    : campaignUpdateError
                      ? "border-red-800/40 bg-red-950 text-red-300 shadow-md shadow-red-900/20"
                      : "bg-zinc-800 bg-opacity-90 text-zinc-300 shadow-md hover:bg-zinc-700 hover:text-white"
                }`}
                isLoading={isUpdatingCampaign}
                onClick={onClickSaveCampaign}
                icon={
                  isUpdatingCampaign ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : campaignUpdateError ? (
                    <AlertCircle className="h-4 w-4 text-red-400" />
                  ) : hasUpdatedCampaign ? (
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )
                }>
                {!isUpdatingCampaign &&
                  !hasUpdatedCampaign &&
                  !campaignUpdateError &&
                  "Save as Draft"}
                {isUpdatingCampaign && "Saving..."}
                {hasUpdatedCampaign && "Campaign Saved!"}
                {campaignUpdateError && "Save Failed"}
              </Button>
              {!isUpdatingCampaign && (
                <div className="pointer-events-none absolute inset-0 rounded-md bg-gradient-to-r from-zinc-800/0 via-zinc-700/5 to-zinc-800/0" />
              )}
            </div>
          </div>
        )}

        {nextStep && (
          <Button
            className="rounded-md bg-[#006139] px-5 py-2.5 font-medium text-white shadow-sm hover:bg-[#00512F]"
            onClick={goToNextStep}
            disabled={isUpdatingCampaign}>
            Continue to {nextStep?.title}
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        )}
      </div>
    </footer>
  );
}
