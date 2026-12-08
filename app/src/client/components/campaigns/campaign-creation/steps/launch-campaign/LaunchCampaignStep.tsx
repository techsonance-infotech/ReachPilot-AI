"use client";
import {
  CampaignEmailConfig,
  campaignLaunchFormikSchema,
  CampaignLaunchFormValues,
} from "./CampaignEmailConfig";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { useQuery } from "@tanstack/react-query";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useUser } from "@/client/hooks/useUser";
import { LinkedInUser, LinkedinUserAccount, Weekday } from "@/types/linkedin";
import {
  campaignType,
  CampaignUpdate,
  LinkedinAccountRow,
  weekday,
} from "@reachpilot-ai/db";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Tuple } from "@/common/utils/types";
import { useFormikWithContext } from "@/client/components/campaigns/campaign-creation/hooks/useFormikWithContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";

// Function to normalize LinkedIn search URLs by replacing %20/%25 with + in keywords parameter
const normalizeLinkedInSearchUrl = (url: string): string => {
  if (!url) {
    return url;
  }

  try {
    const urlObj = new URL(url);

    // Check if this is a LinkedIn search URL
    if (
      urlObj.hostname.includes("linkedin.com") &&
      urlObj.pathname.includes("/search/results/people/")
    ) {
      // Get the keywords parameter
      const keywords = urlObj.searchParams.get("keywords");
      if (keywords) {
        // Replace %20 and %25 with + in the keywords parameter
        const normalizedKeywords = keywords.replace(/%20|%25/g, "+");
        urlObj.searchParams.set("keywords", normalizedKeywords);
      }
    }

    return urlObj.toString();
  } catch {
    // If URL parsing fails, return original URL
    return url;
  }
};
import {
  useGenerateLinkedInCampaign,
  useLinkedInLeadSearch,
  useLinkedInSalesNavigatorLeadSearch,
  useLinkedInPostEngagementSearch,
  useStartLinkedInCampaign,
} from "@/client/api/mutations/linkedin";
import { workspaceSettingsApi } from "@/client/api/query-keys/workspaceSettings";
import React, { useEffect } from "react";

const LaunchCampaignStep = () => {
  const {
    data: { campaign },
    state: { isViewOnly },
    mutations: { updateCampaign, launchCampaign },
  } = useCampaignCreationContext();
  const {
    mutateAsync: generateLinkedInCampaign,
    error: generateLinkedInCampaignError,
  } = useGenerateLinkedInCampaign();
  const { mutateAsync: startLinkedinCampaign } = useStartLinkedInCampaign();
  const { mutateAsync: startLinkedInLeadSearch } = useLinkedInLeadSearch();
  const { mutateAsync: startLinkedInSalesNavigatorLeadSearch, isPending } =
    useLinkedInSalesNavigatorLeadSearch();
  const { mutateAsync: startLinkedInPostEngagementSearch } =
    useLinkedInPostEngagementSearch();
  const router = useRouter();

  const user = useUser();

  // Determine if this is a CSV import campaign
  const isCsvImportCampaign =
    (campaign.type === campaignType.Values["Existing leads"] &&
      campaign.lead_info?.include?.emailList?.type === "CSV") ||
    campaign.type === campaignType.Values["LinkedIn CSV Upload"];

  const { data: campaigns, isLoading: isCampaignsLoading } = useQuery(
    campaignApi.all({ lightweight: true }),
  );

  const { data: LinkedInAccounts, isLoading: areLinkedInAccountLoading } =
    useQuery({
      ...linkedinApi.getUser(
        user?.user?.id,
        user?.user?.app_metadata?.current_workspace_id,
      ),
      enabled:
        !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
    });
  const { data: allLinkedInAccounts } = useQuery(linkedAccountApi.all);
  const { data: workspaceSetting } = useQuery(workspaceSettingsApi.current);

  const linkedInSenderPersona = mergeLinkedInAccounts(
    LinkedInAccounts,
    allLinkedInAccounts,
  );

  useEffect(() => {
    if (
      generateLinkedInCampaignError &&
      typeof generateLinkedInCampaignError === "object" &&
      "response" in generateLinkedInCampaignError
    ) {
      const axiosError = generateLinkedInCampaignError as {
        response?: {
          data?: {
            message?: string;
          };
          status?: number;
        };
        message?: string;
      };

      if (axiosError?.response?.data?.message) {
        const campaignError = axiosError?.response?.data?.message;

        if (
          campaignError &&
          campaignError?.toLowerCase()?.includes("no proxy")
        ) {
          router.push("/campaigns");
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [generateLinkedInCampaignError]);

  const handleSubmit = async (values: CampaignLaunchFormValues) => {
    const updatedCampaign = {
      id: campaign?.id,
      name: values.name,
      lead_count: values.leadCount,
      account_quantity:
        campaign.account_fit_analysis !== null &&
        campaign.account_fit_analysis !== undefined
          ? values.accountQuantity
          : campaign.type === campaignType.Values.ABM
            ? campaign.account_quantity
            : null,
      exclude_leads_from_campaign_ids: values.excludeLeadsFromCampaignIds || [],
      campaign_owners: values.campaignOwners,
      recipient_timezone: values.recipientTimezone,
      sending_schedule: weekday.options
        .map((weekday, index) =>
          values.sendingSchedule[index] === true ? weekday : null,
        )
        .filter(Boolean) as Weekday[],
      auto_purchase_bundle_credit: values.autoPurchaseBundleCredit,
      credit_limit: values.creditLimit,
      performance_tracking_enabled: values.performanceTrackingEnabled,
      unsubscribe_type: values.unsubscribe_type,
      lead_info: {
        ...campaign.lead_info,
        additionalTestingLeads: values.additionalTestingLeadsListId
          ? {
              type: "CSV" as const,
              listId: values.additionalTestingLeadsListId,
              listName: values.additionalTestingLeadsListName,
            }
          : null,
      },
      custom_signature:
        values.unsubscribe_type === "SIGNATURE"
          ? values.custom_signature
          : null,
      // Preserve current campaign status to avoid invalid status transition errors
      status: campaign.status,
      day_count_between_emails: values.dayCountBetweenEmails,
      email_count_per_lead: values.emailCountPerLead,
      enable_email_ramp_up: values.enableEmailRampUp,
    } satisfies CampaignUpdate;

    await updateCampaign(updatedCampaign);
  };

  const formik = useFormikWithContext<CampaignLaunchFormValues>({
    initialValues: {
      name: campaign.name,
      leadCount: campaign.lead_count,
      accountQuantity: campaign.account_quantity || 200,
      excludeLeadsFromCampaignIds:
        campaign.exclude_leads_from_campaign_ids || [],
      campaignOwners: campaign.campaign_owners || [],
      recipientTimezone: campaign.recipient_timezone,
      sendingSchedule: weekday.options.map((day) =>
        campaign.sending_schedule.includes(day),
      ) as Tuple<boolean, 7>,
      autoPurchaseBundleCredit: campaign.auto_purchase_bundle_credit ?? false,
      creditLimit: campaign.credit_limit ?? 200,
      performanceTrackingEnabled: campaign.performance_tracking_enabled ?? true,
      unsubscribe_type: campaign.unsubscribe_type,
      additionalTestingLeadsListId:
        campaign.lead_info.additionalTestingLeads?.listId || "",
      additionalTestingLeadsListName:
        campaign.lead_info.additionalTestingLeads?.listName || "",
      custom_signature: campaign.custom_signature || "Sent from my iPhone",
      dayCountBetweenEmails: campaign.day_count_between_emails,
      emailCountPerLead: campaign.email_count_per_lead,
      enableEmailRampUp: campaign.enable_email_ramp_up,
    },
    validationSchema: toFormikValidationSchema(campaignLaunchFormikSchema),
    onSubmit: handleSubmit,
  });

  const onClickSaveCampaign = async () => {
    try {
      await handleSubmit(formik.values);
      toast.success("Campaign settings saved successfully!");
    } catch (error: unknown) {
      let errorMessage = "Failed to save campaign settings. Please try again.";

      if (error instanceof Error) {
        errorMessage = error.message;
      }

      toast.error(errorMessage);
    }
  };

  const onClickLaunchCampaign = async () => {
    await handleSubmit(formik.values);
    const searchParams = new URLSearchParams();
    const hasCreditLimit = formik.values.creditLimit > 0;
    searchParams.append(
      "auto_purchase_bundle_credit",
      (hasCreditLimit || formik.values.autoPurchaseBundleCredit).toString(),
    );
    if (hasCreditLimit) {
      searchParams.append("credit_limit", formik.values.creditLimit.toString());
    }

    if (campaign.type === campaignType.Values.LinkedIn) {
      const body = {
        campaignName: formik.values.name,
        liEmail:
          campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email || "",
        type:
          campaign.seller_personas[0]?.linkedin_accounts?.[0]
            ?.linkedin_account_type || "custom",
        prospects: [],
        current_workspace_id: user?.user?.app_metadata?.current_workspace_id,
        reachPilotCampaignId: campaign.id,
        total_recipients: formik.values.leadCount,
        excludeLeadsFromCampaignIds: formik.values.excludeLeadsFromCampaignIds,
        workflowId:
          campaign?.metadata?.wizard?.steps?.linkedinsequence?.workflowId || "",
      };

      try {
        const liCampaign = await generateLinkedInCampaign(body);
        const startBody = {
          campaignId: liCampaign.campaign._id,
          body: {
            campaignId: liCampaign.campaign._id,
            liEmail:
              campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email || "",
          },
        };
        await startLinkedinCampaign(startBody);

        await launchCampaign({
          campaignId: campaign.id,
          searchParams,
        });

        toast.success("Campaign launched successfully!");
        router.push("/campaigns");
      } catch (error: unknown) {
        let errorMessage = "An unexpected error occurred. Please try again.";

        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: {
              data?: {
                message?: string;
              };
              status?: number;
            };
            message?: string;
          };

          if (axiosError?.response?.data?.message) {
            errorMessage = axiosError?.response?.data?.message;
          }
        } else if (error instanceof Error) {
          errorMessage = error?.message;
        }

        toast.error(errorMessage);
      }
    } else if (
      campaign.type === campaignType.Values["LinkedIn Basic Search"] ||
      campaign.type === campaignType.Values["LinkedIn Sales Navigator"] ||
      campaign.type === campaignType.Values["LinkedIn Post Engagement"]
    ) {
      try {
        let leadSearchJobId = "";

        const isBasicSearch =
          campaign.type === campaignType.Values["LinkedIn Basic Search"];
        const isSalesNavigator =
          campaign.type === campaignType.Values["LinkedIn Sales Navigator"];
        const isPostEngagement =
          campaign.type === campaignType.Values["LinkedIn Post Engagement"];

        if (isBasicSearch || isSalesNavigator || isPostEngagement) {
          const metadata = (campaign.metadata as Record<string, unknown>) || {};
          let linkedinSearchUrl = "";

          if (isBasicSearch) {
            const rawUrl =
              typeof metadata.linkedin_search_url === "string"
                ? metadata.linkedin_search_url
                : "";
            linkedinSearchUrl = normalizeLinkedInSearchUrl(rawUrl);
          } else if (isSalesNavigator) {
            linkedinSearchUrl =
              typeof metadata.linkedin_sales_navigator_url === "string"
                ? metadata.linkedin_sales_navigator_url
                : "";
          } else if (isPostEngagement) {
            linkedinSearchUrl =
              typeof metadata.linkedin_post_url === "string"
                ? metadata.linkedin_post_url
                : "";
          }

          if (linkedinSearchUrl) {
            if (isPostEngagement) {
              // For post engagement campaigns, use postUrl
              const postEngagementBody = {
                liEmail:
                  campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email ||
                  "",
                postUrl: linkedinSearchUrl,
                leadTarget: formik.values.leadCount.toString(),
                campaignId: campaign.id,
              };

              const leadSearchResponse =
                (await startLinkedInPostEngagementSearch(
                  postEngagementBody,
                )) as { jobId?: string };

              leadSearchJobId = leadSearchResponse?.jobId || "";
            } else {
              // For other LinkedIn campaigns, use searchUrl
              const leadSearchBody = {
                liEmail:
                  campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email ||
                  "",
                searchUrl: linkedinSearchUrl,
                leadTarget: formik.values.leadCount.toString(),
                campaignId: campaign.id,
              };

              const leadSearchFunction = isBasicSearch
                ? startLinkedInLeadSearch
                : startLinkedInSalesNavigatorLeadSearch;

              const leadSearchResponse = (await leadSearchFunction(
                leadSearchBody,
              )) as { jobId?: string };

              leadSearchJobId = leadSearchResponse?.jobId || "";
            }
          }
        }

        const body = {
          campaignName: formik.values.name,
          liEmail:
            campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email || "",
          type:
            campaign.type === campaignType.Values["LinkedIn Sales Navigator"]
              ? "sales_navigator"
              : "custom",
          prospects: [],
          current_workspace_id: user?.user?.app_metadata?.current_workspace_id,
          reachPilotCampaignId: campaign.id,
          leadSearchJobId: leadSearchJobId,
          total_recipients: formik.values.leadCount,
          excludeLeadsFromCampaignIds:
            formik.values.excludeLeadsFromCampaignIds,
          workflowId:
            campaign?.metadata?.wizard?.steps?.linkedinsequence?.workflowId ||
            "",
        };

        const liCampaign = await generateLinkedInCampaign(body);
        const startBody = {
          campaignId: liCampaign.campaign._id,
          body: {
            campaignId: liCampaign.campaign._id,
            liEmail:
              campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email || "",
          },
        };
        await startLinkedinCampaign(startBody);

        await launchCampaign({
          campaignId: campaign.id,
          searchParams,
        });

        toast.success(`${campaign.type} campaign launched successfully!`);
        router.push("/campaigns");
      } catch (error: unknown) {
        let errorMessage = "An unexpected error occurred. Please try again.";

        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as {
            response?: {
              data?: {
                message?: string;
              };
            };
            message?: string;
          };

          if (axiosError?.response?.data?.message) {
            errorMessage = axiosError.response.data.message;
          } else if (axiosError?.message) {
            errorMessage = axiosError.message;
          }
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }

        toast.error(errorMessage);
      }
    } else if (campaign.type === campaignType.Values["LinkedIn CSV Upload"]) {
      try {
        const body = {
          campaignName: formik.values.name,
          liEmail:
            campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email || "",
          prospects: [],
          type:
            campaign.seller_personas[0]?.linkedin_accounts?.[0]
              ?.linkedin_account_type || "custom",
          current_workspace_id: user?.user?.app_metadata?.current_workspace_id,
          reachPilotCampaignId: campaign.id,
          total_recipients: formik.values.leadCount,
          excludeLeadsFromCampaignIds:
            formik.values.excludeLeadsFromCampaignIds,
        };

        const liCampaign = await generateLinkedInCampaign(body);
        const startBody = {
          campaignId: liCampaign.campaign._id,
          body: {
            campaignId: liCampaign.campaign._id,
            liEmail:
              campaign.seller_personas[0]?.linkedin_accounts?.[0]?.email || "",
          },
        };
        await startLinkedinCampaign(startBody);

        await launchCampaign({
          campaignId: campaign.id,
          searchParams,
        });

        toast.success("LinkedIn CSV Upload campaign launched successfully!");
        router.push("/campaigns");
      } catch (error: unknown) {
        let errorMessage = "An unexpected error occurred. Please try again.";

        if (error instanceof Error) {
          errorMessage = error.message;
        }

        toast.error(errorMessage);
      }
    } else {
      await launchCampaign({
        campaignId: campaign.id,
        searchParams,
      });

      toast.success("Campaign launched successfully!");
      router.push("/campaigns");
    }
  };

  if (isCampaignsLoading || areLinkedInAccountLoading) {
    return (
      <div className="flex min-h-[calc(100vh-70px)] w-full items-center justify-center">
        <div className="text-center">Loading campaign data...</div>
      </div>
    );
  }

  return (
    <>
      <CampaignCreationHeader
        title="Launch Campaign"
        subtext="Outsmart your competition - finalize your campaign settings and launch when you're ready."
      />
      <CampaignEmailConfig
        formik={formik}
        onClickLaunchCampaign={onClickLaunchCampaign}
        onClickSaveCampaign={onClickSaveCampaign}
        linkedInSenderPersona={linkedInSenderPersona}
        campaigns={campaigns}
        isViewOnly={isViewOnly}
        loader={isPending}
        isCsvImportCampaign={isCsvImportCampaign}
        workspaceSetting={workspaceSetting}
      />
    </>
  );
};

export default LaunchCampaignStep;

function mergeLinkedInAccounts(
  linkedInAccounts: LinkedinUserAccount | null | undefined,
  allLinkedInAccounts: LinkedinAccountRow[] | undefined,
): (LinkedInUser & LinkedinAccountRow)[] {
  if (!linkedInAccounts?.user.linkedIns || !allLinkedInAccounts) {
    return [];
  }

  return linkedInAccounts.user.linkedIns
    .map((account) => {
      const matchingAccount = allLinkedInAccounts.find(
        (linkedInAcc) =>
          linkedInAcc.reference_id === account._id &&
          linkedInAcc?.linkedin_seller_personas?.length,
      );
      return matchingAccount
        ? {
            ...account,
            ...matchingAccount,
          }
        : null;
    })
    .filter(Boolean) as (LinkedInUser & LinkedinAccountRow)[];
}
