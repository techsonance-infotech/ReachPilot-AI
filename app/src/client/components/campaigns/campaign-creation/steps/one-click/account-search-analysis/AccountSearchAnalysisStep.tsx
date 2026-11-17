"use client";

import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { AccountFitAnalysisDisabled } from "@/client/components/campaigns/campaign-creation/steps/one-click/account-fit-analysis/AccountFitAnalysisDisabled";
import { formSchema } from "@/client/components/campaigns/campaign-creation/steps/one-click/account-search-analysis/AccountSearchAnalysisForm";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import {
  genericStatus,
  OrganizationWithAccountFitAnalysis,
} from "@instasdr/db";
import { useQuery } from "@tanstack/react-query";
import { useFormik } from "formik";
import { AlertCircle, ExternalLink, Info, Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toFormikValidationSchema } from "zod-formik-adapter";
import {
  AccountSearchAnalysisForm,
  AccountSearchAnalysisFormSchema,
} from "./AccountSearchAnalysisForm";
import { cn } from "@/client/utils/cn";
import { AccountSearchAnalysisLoading } from "./AccountSearchAnalysisLoading";
import { AccountSearchAnalysisError } from "./AccountSearchAnalysisError";
import { campaignApi } from "@/client/api/query-keys/campaign";

// Define the interface at the top level so it's accessible throughout the file
interface AccountFitAnalysisExtendedMetadata {
  perplexityError?: string;
  researchAgentError?: string;
  status: string;
  companies: OrganizationWithAccountFitAnalysis[];
}

// Create a global variable to store callback reference
// This will be set by the form and called by the card component
let globalExcludeCallback: ((domain: string) => void) | null = null;

// Set global exclude callback function that can be called from CompanyCard
export function setGlobalExcludeCallback(callback: (domain: string) => void) {
  globalExcludeCallback = callback;
}

// Company Card component with toggle functionality
function CompanyCard({
  company,
}: {
  company: OrganizationWithAccountFitAnalysis;
}) {
  const [excluded, setExcluded] = useState(false);

  // Extract domain from website URL
  const getDomain = () => {
    if (!company.website_url) {
      return company.name;
    }
    return company.website_url
      .replace("https://", "")
      .replace("http://", "")
      .replace("www.", "")
      .split("/")[0];
  };

  // Function to add domain to the avoid list
  const addToAvoidList = () => {
    const domain = getDomain();

    // Call the global exclude callback if available
    if (globalExcludeCallback) {
      globalExcludeCallback(domain);
      setExcluded(true);
    } else {
      // Removed console.error

      // Fallback to direct DOM manipulation if callback not available
      const formInput = document.getElementById(
        "companiesToAvoid",
      ) as HTMLInputElement;
      if (formInput) {
        const currentValue = formInput.value.trim();
        formInput.value = currentValue ? `${currentValue}, ${domain}` : domain;

        // Dispatch events to trigger React and Formik
        ["input", "change"].forEach((eventType) => {
          const event = new Event(eventType, { bubbles: true });
          formInput.dispatchEvent(event);
        });

        setExcluded(true);
      }
    }
  };

  if (!company.account_fit_analysis) {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-700/50 bg-gradient-to-br from-zinc-900/90 to-zinc-900/70 p-4 shadow-sm transition-colors hover:border-zinc-600/70 hover:bg-gradient-to-br hover:from-zinc-900/95 hover:to-zinc-800/70">
        <div className="flex items-center gap-3">
          <h4 className="font-medium text-white">{company.name}</h4>
          {company.website_url && (
            <a
              href={company.website_url}
              target="_blank"
              rel="noopener noreferrer">
              <span className="text-xs text-zinc-400">
                {company.website_url}
              </span>
              <ExternalLink className="ml-1.5 inline h-3 w-3 text-zinc-400" />
            </a>
          )}
        </div>
      </div>
    );
  }

  const getScoreBasedClass = () => {
    if (!company.account_fit_analysis) {
      return "";
    }

    if (company.account_fit_analysis.status !== genericStatus.Values.Success) {
      return "border-zinc-700 text-xs font-normal";
    }

    const score = company.account_fit_analysis.score;
    if (score >= 50) {
      return "border-emerald-700/50 bg-emerald-900/30 text-emerald-400 font-medium";
    }
    return "border-zinc-600 bg-zinc-800/50 text-zinc-400 font-medium";
  };

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-zinc-700/50 bg-gradient-to-br from-zinc-900/90 to-zinc-900/70 p-4 shadow-sm transition-colors hover:border-zinc-600/70 hover:bg-gradient-to-br hover:from-zinc-900/95 hover:to-zinc-800/70">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-white">{company.name}</h4>
          {company.website_url && (
            <a
              href={company.website_url}
              target="_blank"
              rel="noopener noreferrer">
              <span className="text-xs text-zinc-400">
                {company.website_url}
              </span>
              <ExternalLink className="ml-1.5 inline h-3 w-3 text-zinc-400" />
            </a>
          )}
          {company.account_fit_analysis.status ===
          genericStatus.Values.Error ? (
            <Badge
              variant="outline"
              className="border-red-700/30 text-xs font-normal text-red-500">
              Analysis failed
            </Badge>
          ) : company.account_fit_analysis.status ===
            genericStatus.Values.Loading ? (
            <Badge
              variant="outline"
              className="border-zinc-700 text-xs font-normal">
              <div className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
                Analyzing account fit
              </div>
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className={cn(
                "rounded-full border-zinc-700 text-xs font-normal",
                getScoreBasedClass(),
              )}>
              {company.account_fit_analysis.status ===
                genericStatus.Values.Success &&
                `${company.account_fit_analysis.score}% Match`}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="ml-auto">
            {!excluded &&
              company.account_fit_analysis.status ===
                genericStatus.Values.Success && (
                <button
                  onClick={addToAvoidList}
                  className="text-xs text-white hover:text-zinc-300 hover:underline">
                  Exclude
                </button>
              )}

            {excluded && (
              <span className="text-xs text-zinc-500">Excluded</span>
            )}
          </div>
        </div>
      </div>

      {company.account_fit_analysis.status === genericStatus.Values.Success && (
        <div className="flex flex-col gap-3">
          <div>
            <h4 className="mb-1 text-sm font-medium text-zinc-200">About</h4>
            <p className="text-sm text-zinc-400">
              {company.account_fit_analysis.description.length > 300
                ? company.account_fit_analysis.description
                    .substring(0, 300)
                    .trim() + "..."
                : company.account_fit_analysis.description}
            </p>
          </div>

          <div>
            <h4 className="mb-1 text-sm font-medium text-zinc-200">
              Why This Company Matches
            </h4>
            <div className="flex flex-col gap-1.5">
              {company.account_fit_analysis.signals_matched.map(
                (signal, index) => (
                  <div key={index} className="flex gap-2 text-sm text-zinc-300">
                    <div className="mt-1 shrink-0">•</div>
                    <div>{signal}</div>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// AccountSearchResults component
function AccountSearchResults({
  companies,
}: {
  companies: OrganizationWithAccountFitAnalysis[];
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const {
    data: { campaign },
    mutations: { updateCampaign: _updateCampaign },
    state: { isViewOnly: _isViewOnly },
  } = useCampaignCreationContext();

  // Get the source companies (the ones we're comparing against)
  const sourceCompanies =
    campaign.account_fit_analysis?.lookAlikeCompanies || [];

  // Get excluded domains from the technologies array
  const excludedDomains = (
    campaign.account_fit_analysis?.company_profile?.technologies || []
  )
    .filter((tech) => tech.startsWith("exclude:"))
    .map((tech) => tech.replace("exclude:", ""));

  // Filter out companies that are in our source list or in the excluded list
  const filteredCompanies = companies.filter((company) => {
    // Get domain from website URL
    const domain = company.website_url
      ? company.website_url
          .replace("https://", "")
          .replace("http://", "")
          .replace("www.", "")
          .split("/")[0]
      : company.name.toLowerCase();

    // Check if this domain is in our source companies list
    const isSourceCompany = sourceCompanies.some((sourceCompany) => {
      const sourceDomain = sourceCompany
        .toLowerCase()
        .replace("https://", "")
        .replace("http://", "")
        .replace("www.", "")
        .split("/")[0];

      return domain.includes(sourceDomain) || sourceDomain.includes(domain);
    });

    // Check if this domain is in our excluded domains list
    const isExcludedDomain = excludedDomains.some((excludedDomain) => {
      const cleanExcludedDomain = excludedDomain
        .toLowerCase()
        .replace("https://", "")
        .replace("http://", "")
        .replace("www.", "")
        .split("/")[0];

      return (
        domain.includes(cleanExcludedDomain) ||
        cleanExcludedDomain.includes(domain)
      );
    });

    // Only include companies that are not in either list
    return !isSourceCompany && !isExcludedDomain;
  });

  // Sort companies by match score (highest first)
  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    // Helper to determine sorting priority based on company status
    const getCompanyPriority = (
      company: OrganizationWithAccountFitAnalysis,
    ): number => {
      if (!company.account_fit_analysis) {
        return 3; // No analysis, low priority
      }

      if (company.account_fit_analysis.status === genericStatus.Values.Error) {
        return 4; // Error, lowest priority
      }

      if (
        company.account_fit_analysis.status === genericStatus.Values.Loading
      ) {
        return 2; // Loading, medium-low priority
      }

      if (
        company.account_fit_analysis.status === genericStatus.Values.Success
      ) {
        // Check score
        if (
          "score" in company.account_fit_analysis &&
          company.account_fit_analysis.score >= 50
        ) {
          return 0; // High score, highest priority
        } else {
          return 1; // Low score, high-medium priority
        }
      }

      return 3; // Default fallback
    };

    const priorityA = getCompanyPriority(a);
    const priorityB = getCompanyPriority(b);

    // First sort by priority
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }

    // If both have the same priority and are success with scores, sort by score (highest first)
    if (priorityA === 0 || priorityA === 1) {
      const scoreA =
        a.account_fit_analysis?.status === genericStatus.Values.Success &&
        "score" in a.account_fit_analysis
          ? a.account_fit_analysis.score
          : 0;
      const scoreB =
        b.account_fit_analysis?.status === genericStatus.Values.Success &&
        "score" in b.account_fit_analysis
          ? b.account_fit_analysis.score
          : 0;
      return scoreB - scoreA;
    }

    // Default to sorting by name
    return a.name.localeCompare(b.name);
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCompanies = sortedCompanies.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedCompanies.length / itemsPerPage);

  // Calculate statistics about filtered companies
  const filteredOutCount = companies.length - filteredCompanies.length;

  // Count how many were filtered out from each category
  const sourceFilterCount = companies.filter((company) => {
    const domain = company.website_url
      ? company.website_url
          .replace("https://", "")
          .replace("http://", "")
          .replace("www.", "")
          .split("/")[0]
      : company.name.toLowerCase();

    return sourceCompanies.some((sourceCompany) => {
      const sourceDomain = sourceCompany
        .toLowerCase()
        .replace("https://", "")
        .replace("http://", "")
        .replace("www.", "")
        .split("/")[0];

      return domain.includes(sourceDomain) || sourceDomain.includes(domain);
    });
  }).length;

  const excludedFilterCount = filteredOutCount - sourceFilterCount;

  return (
    <div className="flex flex-col gap-6">
      <div className="relative isolate rounded-lg border border-emerald-800/20 bg-gradient-to-br from-zinc-900/95 via-zinc-800/80 to-zinc-900/90 p-6 shadow-lg shadow-black/30 backdrop-blur-[10px]">
        <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-emerald-950/5 to-emerald-900/5 opacity-70"></div>

        <div className="relative mb-4">
          <h2 className="text-xl font-semibold text-white">Preview Results</h2>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-zinc-400">Here are your best matches</p>
            {filteredOutCount > 0 && (
              <p className="text-xs text-zinc-500">
                {sourceFilterCount > 0 && (
                  <span>
                    {sourceFilterCount} source{" "}
                    {sourceFilterCount === 1 ? "company" : "companies"}
                  </span>
                )}
                {sourceFilterCount > 0 && excludedFilterCount > 0 && (
                  <span> and </span>
                )}
                {excludedFilterCount > 0 && (
                  <span>
                    {excludedFilterCount} excluded{" "}
                    {excludedFilterCount === 1 ? "company" : "companies"}
                  </span>
                )}
                <span> filtered from results</span>
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {currentCompanies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex justify-center">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                className="border-zinc-700/50 bg-zinc-800/80 text-zinc-300 hover:border-zinc-600/70 hover:bg-zinc-800 hover:text-white"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}>
                Previous
              </Button>
              <div className="flex items-center gap-1 px-2 text-sm text-zinc-400">
                <span>Page</span>
                <span className="font-medium text-white">{currentPage}</span>
                <span>of</span>
                <span className="font-medium text-white">{totalPages}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="border-zinc-700/50 bg-zinc-800/80 text-zinc-300 hover:border-zinc-600/70 hover:bg-zinc-800 hover:text-white"
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}>
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function AccountSearchAnalysisStep() {
  const {
    data: { campaign },
    mutations: { generateAccountFitAnalysis, updateCampaign: _updateCampaign },
    state: { isViewOnly },
    loaders: { isGeneratingAccountFitAnalysis },
  } = useCampaignCreationContext();

  const { data: subscription } = useQuery(subscriptionApi.current);
  const availableAIResearchCredits =
    (subscription?.credits?.ai_research_credits || 0) -
    (subscription?.usage?.ai_research_credits || 0);
  const { data: accountFitPopUpData, refetch: refetchAccountFitPopUpData } =
    useQuery(featureCheckApi.check(["accountFit"]));
  const { open: openModal } = useCreditCheckModal({
    ...accountFitPopUpData,
  });

  const [isAccountSearchAnalysisEnabled, setIsAccountSearchAnalysisEnabled] =
    useState(!!campaign.account_fit_analysis);

  // Fetch organizations from database if account search is enabled
  const { data: organizationsFromDb } = useQuery({
    ...campaignApi.single(campaign.id)._ctx.organizations(),
    enabled: isAccountSearchAnalysisEnabled, // Remove the account_quantity requirement for now
    staleTime: 0, // Always fetch fresh data
    gcTime: 0, // Don't cache
  });

  const accountFitAnalysisMetadata = campaign.metadata?.wizard?.steps
    ?.accountFitAnalysis as AccountFitAnalysisExtendedMetadata;

  // Use organizations from database if available, otherwise fall back to metadata
  const companies: OrganizationWithAccountFitAnalysis[] =
    organizationsFromDb && organizationsFromDb.length > 0
      ? (organizationsFromDb as OrganizationWithAccountFitAnalysis[])
      : accountFitAnalysisMetadata?.companies || [];

  const formik = useFormik<AccountSearchAnalysisFormSchema>({
    initialValues: {
      lookAlikeCompanies:
        campaign.account_fit_analysis?.lookAlikeCompanies || [],
      rawLookAlikeCompanies: (
        campaign.account_fit_analysis?.lookAlikeCompanies || []
      ).join(", "),
      rawCompaniesToAvoid: "",
      companiesToAnalyze:
        campaign.account_fit_analysis?.company_profile?.per_page || 10,
      company_profile: {
        locations:
          campaign.account_fit_analysis?.company_profile?.locations || [],
        industries:
          campaign.account_fit_analysis?.company_profile?.industries || [],
        sizes: campaign.account_fit_analysis?.company_profile?.sizes || [],
        revenueRange: campaign.account_fit_analysis?.company_profile
          ?.revenueRange || {
          min: 0,
          max: 5000000000,
        },
        per_page:
          campaign.account_fit_analysis?.company_profile?.per_page || 10,
        technologies:
          campaign.account_fit_analysis?.company_profile?.technologies || [],
        employee_count: campaign.account_fit_analysis?.company_profile
          ?.employee_count || {
          min: 0,
          max: 10000,
        },
      },
      signals: [],
    },
    validationSchema: isAccountSearchAnalysisEnabled
      ? toFormikValidationSchema(formSchema)
      : undefined,
    onSubmit: async (values) => {
      const { data: accountFitPopUpData } = await refetchAccountFitPopUpData();

      if (!accountFitPopUpData?.allowed) {
        openModal(accountFitPopUpData);
        return;
      }

      if ((availableAIResearchCredits ?? 0) < 1) {
        openModal();
        return;
      }

      await generateAccountFitAnalysis({
        lookAlikeCompanies: values.lookAlikeCompanies,
        companiesToAnalyze: values.companiesToAnalyze,
        company_profile: values.company_profile,
        signals: values.signals || [],
      });
    },
  });

  const hasInsufficientCredits =
    (availableAIResearchCredits ?? 0) < 1 ||
    (availableAIResearchCredits ?? 0) <
      Math.ceil(formik.values.companiesToAnalyze / 10);

  const accountFitAnalysisStatus = accountFitAnalysisMetadata?.status;

  const isLoading =
    accountFitAnalysisStatus === genericStatus.Values.Loading ||
    formik.isSubmitting ||
    isGeneratingAccountFitAnalysis;
  const hasCompanies = companies.length > 0;

  // Check if there's a Perplexity API error
  const hasPerplexityError =
    accountFitAnalysisMetadata?.perplexityError !== undefined ||
    accountFitAnalysisMetadata?.researchAgentError !== undefined ||
    (accountFitAnalysisStatus === genericStatus.Values.Error &&
      companies.length === 0);

  const onClickEnableAccountFitAnalysis = async () => {
    // Create an empty account_fit_analysis object to initialize with
    const emptyAccountFitAnalysis = {
      lookAlikeCompanies: [],
      companiesToAnalyze: 10,
      company_profile: {
        locations: [],
        industries: [],
        sizes: [],
        revenueRange: {
          min: 0,
          max: 5000000000,
        },
        per_page: 10,
        technologies: [],
        employee_count: {
          min: 0,
          max: 10000,
        },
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

    // Fix the abTesting.preview structure - remove invalid Loading status entries
    // that don't have the required email objects
    if (newMetadata.wizard.steps.abTesting?.preview) {
      const fixedPreview: Record<
        string,
        { status: string; email?: unknown } | Record<string, unknown>
      > = {};

      Object.entries(newMetadata.wizard.steps.abTesting.preview).forEach(
        ([key, value]) => {
          if (
            typeof value === "object" &&
            value !== null &&
            "status" in value
          ) {
            // If status is Loading but no email object, change to Ready
            if (value.status === "Loading" && !("email" in value)) {
              fixedPreview[key] = { status: genericStatus.Values.Ready };
            } else {
              fixedPreview[key] = value;
            }
          } else {
            fixedPreview[key] = value;
          }
        },
      );

      newMetadata.wizard.steps.abTesting.preview =
        fixedPreview as typeof newMetadata.wizard.steps.abTesting.preview;
    }

    // Update campaign with initial account_fit_analysis and reset metadata
    await _updateCampaign({
      id: campaign.id,
      account_fit_analysis: emptyAccountFitAnalysis,
      metadata: newMetadata,
    });

    // Reset the formik form to match the empty account fit analysis
    formik.resetForm({
      values: {
        lookAlikeCompanies: [],
        rawLookAlikeCompanies: "",
        rawCompaniesToAvoid: "",
        companiesToAnalyze: 10,
        company_profile: {
          locations: [],
          industries: [],
          sizes: [],
          revenueRange: {
            min: 0,
            max: 5000000000,
          },
          per_page: 10,
          technologies: [],
          employee_count: {
            min: 0,
            max: 10000,
          },
        },
        signals: [],
      },
    });

    setIsAccountSearchAnalysisEnabled(true);
  };

  return (
    <div className="flex h-full w-full flex-1 flex-col px-4 pb-28 md:px-8 lg:px-16">
      <div className="relative">
        <CampaignCreationHeader
          title="Account Search"
          subtext="Find similar companies to target"
        />

        {isAccountSearchAnalysisEnabled && (
          <div className="absolute right-0 top-2">
            <Button
              variant="outline"
              size="sm"
              className="mt-3 border-zinc-700/50 bg-zinc-800/80 text-zinc-300 hover:border-zinc-600/70 hover:bg-zinc-800 hover:text-white"
              onClick={async () => {
                await _updateCampaign({
                  id: campaign.id,
                  account_fit_analysis: null,
                });
                setIsAccountSearchAnalysisEnabled(false);
              }}
              disabled={isViewOnly}>
              Disable Account Search
            </Button>
          </div>
        )}
      </div>

      {!isAccountSearchAnalysisEnabled ? (
        <AccountFitAnalysisDisabled
          onClickEnable={onClickEnableAccountFitAnalysis}
          isViewOnly={isViewOnly}
        />
      ) : (
        <div className="flex flex-1 flex-col gap-6 lg:flex-row">
          {/* Left panel with form */}
          <div className="w-full lg:w-1/3 lg:max-w-sm">
            <AccountSearchAnalysisForm
              formik={formik}
              isReadOnly={isViewOnly || hasInsufficientCredits}
            />

            <div className="mt-4">
              {hasInsufficientCredits ? (
                <div className="flex items-start gap-2 rounded-lg border border-red-900/30 bg-red-950/30 p-3 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-3 w-3 shrink-0 text-red-400" />
                  <div>
                    <p className="font-medium">Insufficient Credits</p>
                    <p className="mt-1">
                      You need 1 credit to analyze 10 companies. You have{" "}
                      {availableAIResearchCredits} credit available.{" "}
                      <Link
                        href="/settings/pricing"
                        className="font-medium underline underline-offset-4">
                        Purchase credits
                      </Link>
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2 rounded-lg border border-blue-900/30 bg-blue-950/30 p-3 text-xs text-blue-200">
                  <Info className="mt-0.5 h-3 w-3 shrink-0 text-blue-400" />
                  <div>
                    <p className="font-medium">Credit Usage</p>
                    <p className="mt-1">
                      1 AI Research credit per 3 AI-powered analyses •{" "}
                      {availableAIResearchCredits} credits available
                    </p>
                    {(availableAIResearchCredits ?? 0) <= 10 && (
                      <div className="mt-2">
                        <Link
                          href="/settings/pricing"
                          className="text-xs font-medium text-blue-400 hover:text-blue-300">
                          Buy more credits
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel with results or loading state */}
          <div className="w-full lg:w-2/3">
            {isLoading &&
              (() => {
                return <AccountSearchAnalysisLoading />;
              })()}

            {hasPerplexityError &&
              !isLoading &&
              (() => {
                return <AccountSearchAnalysisError />;
              })()}

            {!isLoading &&
              !hasPerplexityError &&
              hasCompanies &&
              (() => {
                return <AccountSearchResults companies={companies} />;
              })()}

            {!isLoading &&
              !hasPerplexityError &&
              !hasCompanies &&
              (() => {
                return (
                  <div className="flex min-h-[500px] items-center justify-center rounded-lg border border-emerald-900/20 bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-emerald-950/20 p-8 shadow-lg">
                    <div className="text-center">
                      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-950/40 p-3 shadow-inner shadow-emerald-950/60">
                        <Search className="h-8 w-8 text-emerald-400" />
                      </div>
                      <h3 className="text-xl font-medium text-white">
                        No Results Yet
                      </h3>
                      <p className="mt-3 max-w-md text-sm text-zinc-400">
                        Enter company names in the form and click "Find Similar
                        Companies" to see results here.
                      </p>
                    </div>
                  </div>
                );
              })()}
          </div>
        </div>
      )}
    </div>
  );
}
