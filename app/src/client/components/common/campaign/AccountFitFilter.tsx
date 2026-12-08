import React from "react";
import {
  BsBuildingCheck as _BsBuildingCheck,
  BsBuildingGear as _BsBuildingGear,
} from "react-icons/bs";
import { Badge as _Badge } from "../../ui/badge";
import { useFormikContext } from "formik";
import { BuyerPersonasFormSchema } from "@/client/components/campaigns/campaign-creation/steps/shared/buyer-personas/BuyerPersonasForm";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { companySizes } from "@reachpilot-ai/db";
import { useEffect } from "react";

export function AccountFitFilter() {
  const {
    data: { campaign },
  } = useCampaignCreationContext();

  const { values, setFieldValue } = useFormikContext<BuyerPersonasFormSchema>();

  // Set use_account_fit_filters based on existence of account_fit_analysis
  useEffect(() => {
    // Force the value to true if account_fit_analysis exists
    if (campaign.account_fit_analysis && !values.use_account_fit_filters) {
      setFieldValue("use_account_fit_filters", true);
    }
    // Force the value to false if account_fit_analysis doesn't exist
    if (!campaign.account_fit_analysis && values.use_account_fit_filters) {
      setFieldValue("use_account_fit_filters", false);
    }
  }, [
    campaign.account_fit_analysis,
    values.use_account_fit_filters,
    setFieldValue,
  ]);

  // Return null (nothing) when account search is disabled
  if (!campaign.account_fit_analysis) {
    return null;
  }

  // Safely access the company_profile properties with proper typing
  type CompanySize = (typeof companySizes.options)[number];
  const _sizes: CompanySize[] =
    campaign.account_fit_analysis.company_profile?.sizes || [];
  const _locations: string[] =
    campaign.account_fit_analysis.company_profile?.locations || [];
  const _industries: string[] =
    campaign.account_fit_analysis.company_profile?.industries || [];
  const _signals: string[] = campaign.account_fit_analysis.signals || [];

  return (
    <div className="border-b border-zinc-800 bg-zinc-900/50 p-4">
      <h4 className="mb-2 text-xs font-medium text-blue-400">
        Account Search is enabled and so we will search for leads in the account
        search criteria.
      </h4>

      <p className="mt-3 text-xs text-zinc-400">
        You can still customize location and job title filters below.
      </p>
    </div>
  );
}

export default AccountFitFilter;
