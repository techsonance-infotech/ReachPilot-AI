"use client";

import React, { useEffect, useState } from "react";
import { Info, Power } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import {
  LeadFitAnalysisForm,
  LeadFitAnalysisFormSchema,
} from "@/client/components/campaigns/campaign-creation/steps/one-click/lead-fit-analysis/LeadFitAnalysisForm";
import { LeadFitResults } from "@/client/components/campaigns/campaign-creation/steps/one-click/lead-fit-analysis/LeadFitResults";
import { LeadFitAnalysisDisabled } from "@/client/components/campaigns/campaign-creation/steps/one-click/lead-fit-analysis/LeadFitAnalysisDisabled";
import { Button } from "@/client/components/ui/button";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { genericStatus } from "@reachpilot-ai/db";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { GenerateLeadFitAnalysisBody } from "@/common/models/api/campaigns/generate";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import Link from "next/link";

export function LeadFitAnalysisStep() {
  const {
    data: { campaign },
    mutations: { generateLeadFitAnalysis, updateCampaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  const { data: subscription } = useQuery(subscriptionApi.current);

  const [isLeadFitAnalysisEnabled, setIsLeadFitAnalysisEnabled] =
    useState<boolean>(false);

  const { data: leadFitFeatureData, refetch: refetchLeadFitFeatureData } =
    useQuery(featureCheckApi.check(["leadFit"]));
  const { open: openModal } = useCreditCheckModal({
    ...leadFitFeatureData,
  });

  useEffect(() => {
    const signals = campaign?.metadata?.wizard?.steps?.leadFitAnalysis?.signals;
    setIsLeadFitAnalysisEnabled(Boolean(signals && signals.length > 0));
  }, [campaign?.metadata?.wizard?.steps?.leadFitAnalysis]);

  const onSubmit = async (values: LeadFitAnalysisFormSchema): Promise<void> => {
    const { data: leadFitFeatureData } = await refetchLeadFitFeatureData();

    if (!leadFitFeatureData?.allowed) {
      openModal(leadFitFeatureData);
      return;
    }

    const body: GenerateLeadFitAnalysisBody & { campaignId: string } = {
      signals: values.signals,
      leadsCount: values.leadsCount,
      campaignId: campaign.id,
    };

    await generateLeadFitAnalysis(body);
    // await generateLeadFitAnalysis(values);
  };

  const onClickEnableLeadFitAnalysis = (): void => {
    setIsLeadFitAnalysisEnabled(true);
  };

  const onClickDisableLeadFitAnalysis = async (): Promise<void> => {
    // Create a new metadata object to reset the lead fit analysis
    const newMetadata = { ...campaign.metadata };

    // Reset the lead fit analysis status and results in metadata
    newMetadata.wizard.steps.leadFitAnalysis = {
      ...newMetadata.wizard.steps.leadFitAnalysis,
      status: genericStatus.Values.Ready,
      signals: [], // Clear signals array
      leads: [], // Clear leads array
      leadsCount: "50", // Add default leadsCount as string
    };

    // Update campaign with reset metadata
    await updateCampaign({
      id: campaign.id,
      metadata: newMetadata,
    });

    // Update the state
    setIsLeadFitAnalysisEnabled(false);
  };

  const leadFitAnalysisData =
    campaign?.metadata?.wizard?.steps?.leadFitAnalysis;
  const isLoading =
    leadFitAnalysisData?.status === genericStatus.Values.Loading &&
    leadFitAnalysisData.signals?.length > 0;
  const isSuccess =
    leadFitAnalysisData?.status === genericStatus.Values.Success;

  return (
    <div className="flex min-h-screen flex-col bg-[#050507] md:flex-row">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <div className="relative z-10 px-8 pb-4 pt-6">
          <div className="flex items-center justify-between">
            <CampaignCreationHeader
              title="Lead Fit Analysis"
              subtext={
                isLeadFitAnalysisEnabled
                  ? "Define your ideal lead profile and AI intent signals. We'll analyze leads from buyer personas to find the best matches based on individual attributes and real-time buying signals."
                  : "Lead analysis is currently disabled. Enable it to find matching leads based on your ideal buyer profile."
              }
            />
            {isLeadFitAnalysisEnabled && !isViewOnly && (
              <Button
                onClick={onClickDisableLeadFitAnalysis}
                variant="outline"
                size="sm"
                className="h-8 border-red-500/30 bg-transparent px-3 text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300">
                <Power className="mr-1.5 h-3.5 w-3.5" />
                Disable Lead Analysis
              </Button>
            )}
          </div>

          <div className="my-8">
            {!isLeadFitAnalysisEnabled ? (
              <LeadFitAnalysisDisabled
                onClickEnable={onClickEnableLeadFitAnalysis}
                isViewOnly={isViewOnly}
              />
            ) : (
              <div className="flex gap-8">
                <div className="mx-auto w-full max-w-3xl basis-2/5 space-y-8">
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="rounded-full bg-blue-500/10 p-1">
                        <Info className="h-4 w-4 text-blue-400" />
                      </div>
                      <div>
                        <p className="text-sm text-blue-300/80">
                          Leads are sourced from the previous Buyer Persona.
                        </p>
                      </div>
                    </div>
                  </div>

                  <LeadFitAnalysisForm
                    initialValues={{
                      signals: leadFitAnalysisData?.signals ?? [],
                      leadsCount: leadFitAnalysisData?.leadsCount ?? "50",
                    }}
                    onSubmit={onSubmit}
                    isViewOnly={isViewOnly}
                  />
                  <div className="flex items-center justify-center gap-2 text-sm text-orange-400">
                    <Info className="h-4 w-4" />
                    <span>1 credit per lead analyzed</span>
                    <span className="text-orange-500/50">•</span>
                    <span>
                      {subscription?.credits.customer_fit_credits} credits
                      available
                    </span>
                    <Link href="/settings/pricing">
                      <Button
                        variant="outline"
                        size="sm"
                        type="button"
                        className="ml-2 h-6 border-orange-500/30 bg-transparent px-2 text-xs text-orange-400 hover:border-[#60a5fa4d] hover:bg-[#2563eb]/10 hover:text-[#2563eb]">
                        Buy credits
                      </Button>
                    </Link>
                  </div>
                </div>

                {(isLoading || isSuccess) && (
                  <LeadFitResults
                    leads={leadFitAnalysisData?.leads || []}
                    totalSignals={leadFitAnalysisData?.signals?.length || 0}
                    isLoading={isLoading}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
