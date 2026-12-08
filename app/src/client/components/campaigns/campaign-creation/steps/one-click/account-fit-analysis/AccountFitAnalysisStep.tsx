"use client";

import React, { useState } from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import {
  AccountFitAnalysisForm,
  AccountFitAnalysisFormSchema,
  formSchema,
} from "@/client/components/campaigns/campaign-creation/steps/one-click/account-fit-analysis/AccountFitAnalysisForm";
import { genericStatus } from "@reachpilot-ai/db";
import { AccountFitResults } from "@/client/components/campaigns/campaign-creation/steps/one-click/account-fit-analysis/AccountFitResults";
import { AccountFitAnalysisLoading } from "@/client/components/campaigns/campaign-creation/steps/one-click/account-fit-analysis/AccountFitAnalysisLoading";
import { AccountFitAnalysisDisabled } from "@/client/components/campaigns/campaign-creation/steps/one-click/account-fit-analysis/AccountFitAnalysisDisabled";
import { Info, Power } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { Button } from "@/client/components/ui/button";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useFormik } from "formik";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import Link from "next/link";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";

export function AccountFitAnalysisStep() {
  const {
    data: { campaign },
    mutations: { generateAccountFitAnalysis, updateCampaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();
  const { data: subscription } = useQuery(subscriptionApi.current);
  const queryClient = useQueryClient();

  const { data: accountFitPopUpData, refetch: refetchAccountFitPopUpData } =
    useQuery(featureCheckApi.check(["accountFit"]));

  const [isAccountFitAnalysisEnabled, setIsAccountFitAnalysisEnabled] =
    useState(campaign.account_fit_analysis !== null);

  const { open: openModal } = useCreditCheckModal({
    ...accountFitPopUpData,
  });

  const formik = useFormik<AccountFitAnalysisFormSchema>({
    initialValues: {
      lookAlikeCompanies:
        campaign.account_fit_analysis?.lookAlikeCompanies || [],
      companiesToAnalyze:
        campaign.account_fit_analysis?.companiesToAnalyze || 50,
      company_profile: {
        locations:
          campaign.account_fit_analysis?.company_profile?.locations ?? [],
        industries:
          campaign.account_fit_analysis?.company_profile?.industries ?? [],
        sizes: campaign.account_fit_analysis?.company_profile?.sizes ?? [],
        revenueRange: campaign.account_fit_analysis?.company_profile
          ?.revenueRange ?? {
          min: 0,
          max: 5000000000,
        },
        per_page:
          campaign.account_fit_analysis?.company_profile?.per_page ?? 50,
      },
      signals: campaign.account_fit_analysis?.signals ?? [],
    },
    validationSchema: isAccountFitAnalysisEnabled
      ? toFormikValidationSchema(formSchema)
      : undefined,
    onSubmit: async (values) => {
      if (!isAccountFitAnalysisEnabled) {
        return;
      }

      const { data: accountFitPopUpData } = await refetchAccountFitPopUpData();

      if (!accountFitPopUpData?.allowed) {
        openModal(accountFitPopUpData);
        return;
      }

      try {
        // Clear any existing errors before submitting
        const newMetadata = { ...campaign.metadata };
        // Use type casting with an interface for metadata
        interface AccountFitAnalysisMetadata {
          researchAgentError?: string;
          perplexityError?: string;
          status: string;
          companies: unknown[];
        }

        const accountFitAnalysis = (newMetadata?.wizard?.steps
          ?.accountFitAnalysis as AccountFitAnalysisMetadata) || {
          status: genericStatus.Values.Ready,
          companies: [],
        };
        // Reset any error messages if present
        if (accountFitAnalysis.researchAgentError) {
          accountFitAnalysis.researchAgentError = undefined;
        }
        if (accountFitAnalysis.perplexityError) {
          accountFitAnalysis.perplexityError = undefined;
        }
        // Update campaign to clear errors
        await updateCampaign({
          id: campaign.id,
          metadata: newMetadata,
        });

        // Submit the analysis request with lookAlikeCompanies
        await generateAccountFitAnalysis({
          company_profile: values.company_profile,
          lookAlikeCompanies: values.lookAlikeCompanies || [],
          companiesToAnalyze: values.companiesToAnalyze || 50,
          signals: values.signals || [],
        });

        // Invalidate the subscription query to refresh the credits display
        queryClient.invalidateQueries({
          queryKey: ["subscription", "current"],
        });
      } catch (error) {
        // If there's an API error, the error is already handled by the API client
        // But we need to manually set the error in the campaign metadata to display it
        const newMetadata = { ...campaign.metadata };

        interface AccountFitAnalysisMetadata {
          researchAgentError?: string;
          perplexityError?: string;
          status: string;
          companies: unknown[];
        }

        const accountFitAnalysis = (newMetadata?.wizard?.steps
          ?.accountFitAnalysis as AccountFitAnalysisMetadata) || {
          status: genericStatus.Values.Ready,
          companies: [],
        };

        // Add the error message to the campaign metadata
        accountFitAnalysis.researchAgentError =
          error instanceof Error
            ? error.message
            : "Account Research Agent encountered an error. Please try again.";

        // Set the status to Error to trigger the error UI
        if (newMetadata?.wizard?.steps?.accountFitAnalysis) {
          newMetadata.wizard.steps.accountFitAnalysis.status =
            genericStatus.Values.Error;
        }

        // Update the campaign metadata with the error
        await updateCampaign({
          id: campaign.id,
          metadata: newMetadata,
        });
      }
    },
  });

  const onClickDisableAccountFitAnalysis = async () => {
    // Create a new metadata object to reset the account fit analysis
    const newMetadata = { ...campaign.metadata };

    // Reset the account fit analysis status and results in metadata
    newMetadata.wizard.steps.accountFitAnalysis = {
      ...newMetadata.wizard.steps.accountFitAnalysis,
      status: genericStatus.Values.Ready,
      companies: [], // Clear the companies array
    };

    // Update campaign with null account_fit_analysis and reset metadata
    await updateCampaign({
      id: campaign.id,
      account_fit_analysis: null,
      metadata: newMetadata,
    });

    // Reset the formik form to initial values
    formik.resetForm();

    setIsAccountFitAnalysisEnabled(false);
  };

  const onClickEnableAccountFitAnalysis = async () => {
    // Create an empty account_fit_analysis object to initialize with
    const emptyAccountFitAnalysis = {
      lookAlikeCompanies: [],
      companiesToAnalyze: 50,
      company_profile: {
        locations: [],
        industries: [],
        sizes: [],
        revenueRange: {
          min: 0,
          max: 5000000000,
        },
        per_page: 50,
      },
      signals: [],
    };

    // Create a new metadata object to reset the account fit analysis
    const newMetadata = { ...campaign.metadata };

    // Make sure the account fit analysis status is set to Ready
    newMetadata.wizard.steps.accountFitAnalysis = {
      ...newMetadata.wizard.steps.accountFitAnalysis,
      status: genericStatus.Values.Ready,
      companies: [], // Clear any previous results
    };

    // Update campaign with initial account_fit_analysis and reset metadata
    await updateCampaign({
      id: campaign.id,
      account_fit_analysis: emptyAccountFitAnalysis,
      metadata: newMetadata,
    });

    // Reset the formik form to match the empty account fit analysis
    formik.resetForm({
      values: {
        lookAlikeCompanies: [],
        companiesToAnalyze: 50,
        company_profile: {
          locations: [],
          industries: [],
          sizes: [],
          revenueRange: {
            min: 0,
            max: 5000000000,
          },
          per_page: 50,
        },
        signals: [],
      },
    });

    setIsAccountFitAnalysisEnabled(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#050507] md:flex-row">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <div className="relative z-10 px-8 pb-4 pt-6">
          <div className="flex items-center justify-between">
            <CampaignCreationHeader
              title="Account Fit Analysis"
              subtext={
                isAccountFitAnalysisEnabled
                  ? "Define your ideal customer profile and AI intent signals. We'll analyze accounts to find the best matches based on company attributes and real-time buying signals."
                  : "Account analysis is currently disabled. Enable it to find matching accounts based on your ideal customer profile."
              }
            />
            {isAccountFitAnalysisEnabled && !isViewOnly && (
              <Button
                onClick={onClickDisableAccountFitAnalysis}
                variant="outline"
                size="sm"
                className="h-8 border-red-500/30 bg-transparent px-3 text-xs text-red-400 hover:bg-red-500/10 hover:text-red-300">
                <Power className="mr-1.5 h-3.5 w-3.5" />
                Disable Account Analysis
              </Button>
            )}
          </div>

          <div className="my-8">
            {!isAccountFitAnalysisEnabled ? (
              <AccountFitAnalysisDisabled
                isViewOnly={isViewOnly}
                onClickEnable={onClickEnableAccountFitAnalysis}
              />
            ) : (
              <div className="flex gap-8">
                <div className="mx-auto w-full max-w-3xl basis-2/5 space-y-8">
                  <AccountFitAnalysisForm
                    formik={formik}
                    isReadOnly={isViewOnly}
                  />
                  <div className="flex items-center justify-center gap-2 text-sm text-orange-400">
                    <Info className="h-4 w-4" />
                    <span>1 credit per 10 accounts analyzed</span>
                    <span className="text-orange-500/50">•</span>
                    <span>
                      {subscription?.credits?.ai_research_credits ?? 0} credits
                      available
                    </span>

                    <Link href="/settings/pricing">
                      <Button
                        variant="outline"
                        size="sm"
                        className="ml-2 h-6 border-orange-500/30 bg-transparent px-2 text-xs text-orange-400 hover:border-[#60a5fa4d] hover:bg-[#2563eb]/10 hover:text-[#2563eb]">
                        Buy credits
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="basis-3/5">
                  {/* Check for errors by examining the metadata directly */}
                  {(() => {
                    interface AccountFitAnalysisMetadata {
                      researchAgentError?: string;
                      perplexityError?: string;
                    }

                    const metadata =
                      (campaign?.metadata?.wizard?.steps
                        ?.accountFitAnalysis as AccountFitAnalysisMetadata) ||
                      {};
                    const hasError =
                      metadata.researchAgentError || metadata.perplexityError;

                    if (hasError) {
                      return (
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-red-500/20 bg-red-500/5 p-10">
                          <div className="mb-4 rounded-full bg-red-500/10 p-3 text-red-400">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={24}
                              height={24}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-6 w-6">
                              <circle cx={12} cy={12} r={10} />
                              <line x1={12} x2={12} y1={8} y2={12} />
                              <line x1={12} x2="12.01" y1={16} y2={16} />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-red-400">
                            Account Research Agent Issue
                          </h3>
                          <p className="mt-2 text-center text-sm text-zinc-400">
                            {metadata.researchAgentError ||
                              metadata.perplexityError ||
                              "Unknown error occurred during account analysis"}
                          </p>
                        </div>
                      );
                    } else if (
                      campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                        ?.status === genericStatus.Values.Loading
                    ) {
                      // If we already have companies, show the results even if the status is still Loading
                      const hasCompanies =
                        Array.isArray(
                          campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                            ?.companies,
                        ) &&
                        campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                          ?.companies.length > 0;

                      // Check if any company has completed analysis or has an error
                      const hasCompletedAnalysis =
                        hasCompanies &&
                        campaign?.metadata?.wizard?.steps?.accountFitAnalysis?.companies.some(
                          (company) =>
                            company.account_fit_analysis?.status ===
                              genericStatus.Values.Success ||
                            company.account_fit_analysis?.status ===
                              genericStatus.Values.Error,
                        );

                      return hasCompanies &&
                        (hasCompletedAnalysis ||
                          campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                            ?.companies.length > 0) ? (
                        <AccountFitResults
                          companies={
                            campaign?.metadata?.wizard?.steps
                              ?.accountFitAnalysis?.companies
                          }
                        />
                      ) : (
                        <AccountFitAnalysisLoading />
                      );
                    } else if (
                      campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                        ?.status === genericStatus.Values.Success
                    ) {
                      const companies =
                        campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                          ?.companies || [];
                      const highScoringCompanies = companies.filter(
                        (company) =>
                          company.account_fit_analysis?.status === "Success" &&
                          company.account_fit_analysis?.score >= 80,
                      );

                      if (highScoringCompanies.length > 0) {
                        return (
                          <AccountFitResults companies={highScoringCompanies} />
                        );
                      } else {
                        return (
                          <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-red-500/20 bg-red-500/5 p-10">
                            <div className="mb-4 rounded-full bg-red-500/10 p-3 text-red-400">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={24}
                                height={24}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={2}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-6 w-6">
                                <circle cx={12} cy={12} r={10} />
                                <line x1={12} x2={12} y1={8} y2={12} />
                                <line x1={12} x2="12.01" y1={16} y2={16} />
                              </svg>
                            </div>
                            <h3 className="text-lg font-medium text-red-400">
                              No high-scoring companies found
                            </h3>
                            <p className="mt-2 text-center text-sm text-zinc-400">
                              No companies scored 80 or above. Please try again
                              later.
                            </p>
                          </div>
                        );
                      }
                    } else if (
                      campaign?.metadata?.wizard?.steps?.accountFitAnalysis
                        ?.status === genericStatus.Values.Error
                    ) {
                      // This handles the case where status is Error but we don't have a specific error message
                      interface AccountFitAnalysisMetadata {
                        researchAgentError?: string;
                        perplexityError?: string;
                      }

                      const metadata =
                        (campaign?.metadata?.wizard?.steps
                          ?.accountFitAnalysis as AccountFitAnalysisMetadata) ||
                        {};

                      return (
                        <div className="flex h-full w-full flex-col items-center justify-center rounded-lg border border-red-500/20 bg-red-500/5 p-10">
                          <div className="mb-4 rounded-full bg-red-500/10 p-3 text-red-400">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={24}
                              height={24}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-6 w-6">
                              <circle cx={12} cy={12} r={10} />
                              <line x1={12} x2={12} y1={8} y2={12} />
                              <line x1={12} x2="12.01" y1={16} y2={16} />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-red-400">
                            Account Research Agent Issue
                          </h3>
                          <p className="mt-2 text-center text-sm text-zinc-400">
                            {metadata.researchAgentError ||
                              metadata.perplexityError ||
                              "Our Account Research Agent is having some issues. Please try again later."}
                          </p>
                          <Button
                            onClick={() => formik.handleSubmit()}
                            variant="outline"
                            className="mt-6 border-red-500/30 text-red-400 hover:bg-red-500/10">
                            Try Again
                          </Button>
                        </div>
                      );
                    }
                    return null;
                  })()}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
