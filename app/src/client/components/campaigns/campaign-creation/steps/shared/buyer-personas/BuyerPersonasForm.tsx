// @ts-nocheck - TODO: Add proper typing in future
"use client";

import React, { useState, useEffect } from "react";
import { Form, FormikProps, FormikProvider } from "formik";
import { z } from "zod";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import {
  campaignType,
  genericStatus,
  Person,
  CompanySizes,
  BuyerPersona,
} from "@reachpilot-ai/db";
import { toFormikValidationSchema } from "zod-formik-adapter";
import AccountFitFilter from "@/client/components/common/campaign/AccountFitFilter";
import BuyerPersonaFilter from "@/client/components/campaigns/campaign-creation/steps/shared/buyer-personas/BuyerPersonasFilter";
import { AlertCircle, Info } from "lucide-react";
import { LeadSearchList } from "../lead-search/LeadSearchList";
import { useUpdateCampaignCompany } from "@/client/api/mutations/campaign";
import toast from "react-hot-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { Spinner } from "@/client/components/ui/spinner";

export type BuyerPersonasFormSchema = {
  job_titles: string[];
  company_sizes: CompanySizes[];
  person_locations: string[];
  organization_locations: string[];
  use_account_fit_filters: boolean;
  include_similar_titles: boolean;
  job_seniorities: string[];
  selected_buyer_persona_names: string[];
};

export const buyerPersonasFormSchema = z.object({
  company_name: z.string().optional(),
  company_sizes: z.array(z.string()),
  companySizeOptions: z
    .array(
      z.object({
        value: z.string(),
        label: z.string(),
      }),
    )
    .optional(),
  use_account_fit_filters: z.boolean(),
  include_similar_titles: z.boolean().default(true),
  job_seniorities: z.array(z.string()).default([]),
  industries: z.array(z.string()).optional(),
  job_titles: z.array(z.string()),
  person_locations: z.array(z.string()),
  organization_locations: z.array(z.string()).default([]),
  selected_buyer_persona_names: z
    .array(z.string().optional())
    .min(1, { message: "Select at least one buyer persona" })
    .default([]),
});

export const buyerPersonasFormValidationSchema = toFormikValidationSchema(
  buyerPersonasFormSchema,
);

export type BuyerPersonasFormProps = {
  formik: FormikProps<BuyerPersonasFormSchema>;
  step: string;
};

export function BuyerPersonasForm({ formik, step }: BuyerPersonasFormProps) {
  const {
    data: { campaign },
    loaders: { isSearchingLeads },
    mutations: { searchLeads },
  } = useCampaignCreationContext();

  const { refetch } = useQuery(subscriptionApi.current);
  const { data: leadSearchPopUpData, refetch: refetchLeadSearchPopUpData } =
    useQuery(featureCheckApi.check(["leadSearch"]));
  const { open: openModal } = useCreditCheckModal({
    ...leadSearchPopUpData,
    feature: {
      ...leadSearchPopUpData?.feature,
      name: "Lead Search",
      description: "Find and analyze potential leads",
    },
  });

  // Add campaign data fetch
  const { data: freshCampaignData, isLoading: isLoadingCampaign } = useQuery(
    campaignApi.single(campaign.id),
  );

  const queryClient = useQueryClient();
  useUpdateCampaignCompany();
  const buyerPersonas =
    freshCampaignData?.campaign_company.buyer_personas ||
    campaign.campaign_company.buyer_personas;
  const [leadList, setLeadList] = useState<Person[]>([]);
  const accountSearchEnabled = !!campaign.account_fit_analysis;

  useEffect(() => {
    const leadsList = buyerPersonas.flatMap(
      (buyerPersona) => buyerPersona.leads?.people ?? [],
    );
    setLeadList(leadsList);
  }, [buyerPersonas, freshCampaignData]);

  // Define the SearchLeadRequest interface
  interface SearchLeadRequest {
    jobTitles: string[];
    companySizes?: string[];
    personLocations: string[];
    organizationLocations?: string[];
    includeLeadsOnlyFromAccountFits: boolean;
    includeSimilarTitles: boolean;
    jobSeniorities: string[];
    existingUserAddedPersonas: BuyerPersona[];
  }

  const handleSearchLeads = async (
    customSearchRequest: SearchLeadRequest | null = null,
  ) => {
    try {
      const { data: leadSearchPopUpData } = await refetchLeadSearchPopUpData();

      if (!leadSearchPopUpData?.allowed) {
        openModal(leadSearchPopUpData);
        return;
      }

      // If we received a search request from BuyerPersonasFilter, use it directly
      if (customSearchRequest) {
        // Use the search request that was passed from BuyerPersonasFilter
        await searchLeads(customSearchRequest);
        return;
      }

      // Otherwise, build our own search request (for backward compatibility)
      // Always use the latest formik values first, as these reflect any changes the user has made
      let allJobTitles: string[] = [...formik.values.job_titles];

      // If formik values are empty, check if any job titles exist in the campaign data
      if (allJobTitles.length === 0) {
        let hasJobTitlesInPersonas = false;

        // From campaign.offer[0].buyer_personas
        if (campaign.offer?.[0]?.buyer_personas) {
          // @ts-ignore
          campaign.offer[0].buyer_personas.forEach((persona) => {
            if (
              persona.job_titles &&
              Array.isArray(persona.job_titles) &&
              persona.job_titles.length > 0
            ) {
              hasJobTitlesInPersonas = true;
              allJobTitles.push(...persona.job_titles);
            }
          });
        }

        // From campaign.campaign_company.buyer_personas
        if (!hasJobTitlesInPersonas) {
          // @ts-ignore
          campaign.campaign_company.buyer_personas.forEach((persona) => {
            if (
              "job_titles" in persona &&
              Array.isArray(persona.job_titles) &&
              persona.job_titles.length > 0
            ) {
              persona.job_titles.forEach((title) => {
                if (!allJobTitles.includes(title)) {
                  allJobTitles.push(title);
                }
              });
            }
          });
        }
      }

      // Clear any duplicate job titles
      allJobTitles = [...new Set(allJobTitles)];

      // Check if any job titles exist
      if (allJobTitles.length === 0) {
        toast.error("At least one job title is required to search for leads");
        return;
      }

      // Limit job titles to a maximum of 3
      const limitedJobTitles = allJobTitles.slice(0, 3);

      const existingUserAddedPersonas =
        campaign.campaign_company.buyer_personas.filter(
          (persona: BuyerPersona) => persona.isUserAdded,
        );

      // Safe logging in development only
      if (process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.log(
          "BuyerPersonasForm created search request with job titles:",
          {
            formikJobTitles: formik.values.job_titles,
            allJobTitles,
            limitedJobTitles,
            campaignPersonas: campaign.campaign_company.buyer_personas,
          },
        );
      }

      await searchLeads({
        jobTitles: limitedJobTitles,
        companySizes: !accountSearchEnabled
          ? formik.values.company_sizes
          : undefined,
        personLocations: formik.values.person_locations || [],
        organizationLocations: !accountSearchEnabled
          ? formik.values.organization_locations
          : undefined,
        includeLeadsOnlyFromAccountFits: accountSearchEnabled,
        includeSimilarTitles: formik.values.include_similar_titles,
        jobSeniorities: formik.values.job_seniorities || [],
        existingUserAddedPersonas,
      });

      // First invalidate the subscription query to ensure fresh data
      await queryClient.invalidateQueries({
        queryKey: ["subscription", "current"],
        refetchType: "all",
      });
      await refetch();
    } catch (_error) {
      toast.error("Error during lead search. Please try again.");
    }
  };

  const renderContent = () => {
    if (isSearchingLeads || isLoadingCampaign) {
      return (
        <div className="col-span-full flex min-h-[800px] w-full items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Spinner size="lg" />
            <p className="text-base text-zinc-400">Searching for leads...</p>
          </div>
        </div>
      );
    }

    if (
      campaign?.metadata?.wizard?.steps?.buyerPersonas?.status ===
      genericStatus.Values.Error
    ) {
      return (
        <div className="flex h-[550px] w-full flex-col items-center justify-center rounded-lg border border-red-500/20 bg-red-500/5 p-10">
          <div className="mb-4 rounded-full bg-red-500/10 p-3 text-red-400">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <p className="text-base font-semibold text-red-500">
            {step === "leadSearch"
              ? "Unexpected Error occurred while searching for leads"
              : "Error Generating Buyer Persona"}
          </p>
          <p className="mt-2 max-w-sm text-sm text-gray-300">
            {step === "leadSearch"
              ? "We couldn't find any leads. Please try again."
              : "We couldn't generate your buyer persona. Please try again"}
            .
          </p>
          <button
            onClick={handleSearchLeads}
            type="button"
            className="mt-4 h-auto rounded-md border border-red-500 px-4 py-2 text-sm text-red-500 transition hover:bg-red-500 hover:text-white">
            Try Again
          </button>
        </div>
      );
    }

    if (step === "buyerPersona") {
      return (
        <div className="min-h-[800px] w-full rounded-lg border border-blue-500/20 bg-blue-500/5 p-10 text-center">
          <div className="mb-4 inline-block rounded-full bg-blue-500/10 p-3 text-blue-400">
            <Info className="h-8 w-8 text-blue-500" />
          </div>
          <h2 className="mb-4 text-xl font-bold text-white">Buyer Personas</h2>
          <p className="mb-6 text-lg text-gray-300">
            Buyer persona information is now managed in the Campaign Offer
            section
          </p>
          <div className="mx-auto max-w-lg text-sm text-gray-400">
            <p>
              The buyer persona management UI has been refactored. All persona
              traits like challenges, solutions and offers are now stored
              directly in the campaign offer section for better organization.
            </p>
          </div>
        </div>
      );
    }

    if (step === "leadSearch") {
      return <LeadSearchList leadList={leadList} />;
    }

    return null;
  };

  return (
    <FormikProvider value={formik}>
      <Form>
        <div className="flex w-full gap-7">
          {step === "leadSearch" &&
            campaign.type !== campaignType.Values["Existing leads"] && (
              <div className="w-1/4">
                <div className="flex h-[calc(100vh-230px)] flex-col border-r border-zinc-800">
                  <AccountFitFilter />
                  <BuyerPersonaFilter onSearchLeads={handleSearchLeads} />
                </div>
              </div>
            )}
          <div className="w-3/4">{renderContent()}</div>
        </div>
      </Form>
    </FormikProvider>
  );
}
