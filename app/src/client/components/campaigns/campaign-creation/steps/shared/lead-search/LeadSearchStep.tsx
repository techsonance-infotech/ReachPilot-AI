import React, { useEffect } from "react";
import {
  BuyerPersonasForm,
  BuyerPersonasFormSchema,
  buyerPersonasFormValidationSchema,
} from "@/client/components/campaigns/campaign-creation/steps/shared/buyer-personas/BuyerPersonasForm";
import { useFormikWithContext } from "@/client/components/campaigns/campaign-creation/hooks/useFormikWithContext";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { useQueryClient } from "@tanstack/react-query";
import { ABTestingDummyDataAlert } from "../../../ab-testing/ABTestingDummyDataAlert";
import { campaignType } from "@reachpilot-ai/db";

export function LeadSearchStep() {
  const {
    data: { campaign },
    state: { isViewOnly: _isViewOnly },
  } = useCampaignCreationContext();

  const { data: subscription, refetch } = useQuery(subscriptionApi.current);
  const queryClient = useQueryClient();

  const isLinkedInCampaign =
    campaign.type === campaignType.Values["LinkedIn Basic Search"] ||
    campaign.type === campaignType.Values["LinkedIn Post Engagement"] ||
    campaign.type === campaignType.Values["LinkedIn CSV Upload"] ||
    campaign.type === campaignType.Values["LinkedIn Sales Navigator"];

  // Extract data from campaign
  const company = campaign.campaign_company;
  const accountSearchEnabled = !!campaign.account_fit_analysis;

  const formik = useFormikWithContext<BuyerPersonasFormSchema>({
    validationSchema: buyerPersonasFormValidationSchema,
    initialValues: {
      job_titles: company.job_titles || [],
      company_sizes: company.company_sizes || [],
      person_locations: company.locations || [],
      organization_locations: company.organization_locations || [],
      use_account_fit_filters: accountSearchEnabled,
      include_similar_titles: company.include_similar_titles ?? true,
      job_seniorities: company.job_seniorities || [],
      selected_buyer_persona_names:
        company.buyer_personas
          ?.filter((bp) => bp.selected)
          .map((bp) => bp.name) || [],
    },
    onSubmit: async () => {
      try {
        // Check credits before proceeding
        const currentCredits = subscription?.credits?.lead_search_credits || 0;
        if (currentCredits < 1) {
          throw new Error(
            "Insufficient credits. Please purchase more credits to continue.",
          );
        }

        // First invalidate the subscription query to ensure fresh data
        await queryClient.invalidateQueries({
          queryKey: ["subscription", "current"],
          refetchType: "all",
        });

        // Then refetch to get the latest data
        await refetch();

        // Additional refresh after a short delay to ensure backend processing is complete
        setTimeout(async () => {
          await queryClient.invalidateQueries({
            queryKey: ["subscription", "current"],
            refetchType: "all",
          });
          await refetch();
        }, 1000);
      } catch (_) {
        // Handle error if needed
      }
    },
  });

  useEffect(() => {
    if (formik.values.use_account_fit_filters !== accountSearchEnabled) {
      formik.setFieldValue("use_account_fit_filters", accountSearchEnabled);
    }
  }, [accountSearchEnabled, formik.values.use_account_fit_filters, formik]);

  return (
    <div>
      <CampaignCreationHeader
        title="Lead Search"
        subtext="This step shows a preview of the leads that'll be used for the campaign."
      />

      <div className="mx-8">
        {isLinkedInCampaign && <ABTestingDummyDataAlert />}
        <BuyerPersonasForm formik={formik} step={"leadSearch"} />
      </div>
    </div>
  );
}
