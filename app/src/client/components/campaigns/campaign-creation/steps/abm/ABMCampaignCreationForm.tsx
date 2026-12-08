"use client";

import {
  useGenerateCampaign,
  useRegenerateCampaign,
} from "@/client/api/mutations/campaign";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { listApi } from "@/client/api/query-keys/list";
import { ElegantDivider } from "@/client/components/common/ElegantDivider";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { Card, CardSection } from "@/client/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/ui/collapsible";
import { FormDescription } from "@/client/components/ui/form";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Textarea } from "@/client/components/ui/textarea";
import { campaignLeadListType, campaignType } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { ErrorMessage, Field, FieldProps, Form, Formik } from "formik";
import {
  Building,
  Database,
  Globe,
  GlobeIcon,
  Loader2,
  PencilLine,
  PlusCircle,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { ProgressLoaderWithSteps } from "../../shared/ProgressLoaderWithSteps";
import { PrivacyPolicyText } from "../shared/PrivacyPolicyText";
import { cn } from "@/client/utils/cn";
import { useCampaignCreationContext } from "../../CampaignCreationContext";
import { GenerateCampaignResponse } from "@/common/models/api/campaigns/generate";
import { UploadCSVButton } from "../../shared/UploadDomainsCSVButton";

const formSchema = z.object({
  website: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) {
          return true; // Allow empty since it's optional
        }
        return val.trim().length > 0;
      },
      { message: "Website URL cannot be empty or contain only spaces" },
    ),
  companyOverview: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val) {
          return true; // Allow empty since it's optional
        }
        return val.trim().length > 0;
      },
      { message: "Company overview cannot be empty or contain only spaces" },
    ),
  listId: z.string().min(1, "Required"),
  excludeDomainListId: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

const DEFAULT_GENERATION_ERROR_MESSAGE =
  "An unexpected error occurred while generating the ABM campaign. Please try again.";

const generationSteps = [
  {
    title: "Analyzing target accounts",
    description:
      "Processing company domain information and extracting insights",
    loadingText:
      "Processing company domains and identifying key account characteristics...",
  },
  {
    title: "Generating account profiles",
    description: "Creating targeted profiles based on company domains",
    loadingText:
      "Creating detailed profiles for each target company based on their industry and size...",
  },
  {
    title: "Creating account-specific content",
    description: "Generating personalized messaging for each company",
    loadingText:
      "Generating personalized messaging tailored to each company's needs and pain points...",
  },
  {
    title: "Setting up email sequence",
    description: "Building follow-up emails and scheduling",
    loadingText:
      "Building follow-up emails and optimizing send times for target accounts...",
  },
  {
    title: "Finalizing ABM campaign",
    description: "Completing campaign setup and optimization",
    loadingText:
      "Preparing your account-based marketing campaign for launch...",
  },
];

export const ABMMarketingCampaignCreationForm = () => {
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [enterWebsiteManually, setEnterWebsiteManually] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const { mutateAsync: generateCampaign, error: campaignGenerationError } =
    useGenerateCampaign();
  const { data: companyDetail, isLoading: isLoadingCompanyDetail } = useQuery(
    companyDetailApi.single,
  );

  const { mutateAsync: regenerateCampaign } = useRegenerateCampaign();

  const campaignContext = useCampaignCreationContext({
    strictCampaign: false,
  });
  const campaign = campaignContext?.data?.campaign;

  // TODO: Confirm whether Hubspot and Salesforce lists include the domain lists
  const { isLoading: isLoadingDomainLists, data: domainLists } = useQuery(
    listApi.all("", "DOMAIN"),
  );

  const router = useRouter();

  // Set initial form values based on use_in_campaigns
  const getInitialFormValues = () => {
    if (companyDetail?.use_in_campaigns) {
      return {
        website:
          campaign?.url_submitted || companyDetail?.company_website || "",
        companyOverview:
          campaign?.campaign_company?.company_overview ||
          companyDetail?.company_overview ||
          "",
        listId: campaign?.lead_info?.include?.domains?.listId || "",
        excludeDomainListId:
          campaign?.lead_info?.exclude?.domains?.listId || "none",
      };
    }
    return {
      website: "",
      companyOverview: "",
      listId: campaign?.lead_info?.include?.domains?.listId || "",
      excludeDomainListId:
        campaign?.lead_info?.exclude?.domains?.listId || "none",
    };
  };

  const handleSubmit = async (values: FormValues) => {
    if (enterWebsiteManually && !values.companyOverview) {
      toast.error("Company overview is required");
      return;
    }

    if (!enterWebsiteManually && !values.website) {
      toast.error("Your company's website URL is required");
      return;
    }

    try {
      setIsGenerating(true);

      let generatedCampaign: GenerateCampaignResponse | null = null;

      const generationOptions = {
        leadInfo: {
          include: {
            domains: {
              type: campaignLeadListType.Values.CSV,
              listId: values.listId,
            },
          },
          ...(values.excludeDomainListId &&
          values.excludeDomainListId !== "none"
            ? {
                exclude: {
                  domains: {
                    type: campaignLeadListType.Values.CSV,
                    listId: values.excludeDomainListId,
                  },
                },
              }
            : {}),
        },
      };

      if (campaignContext) {
        // Reset visited steps to only first step before regenerating
        await campaignContext.wizard.resetVisitedSteps();

        generatedCampaign = await regenerateCampaign({
          campaignId: campaignContext.data.campaign.id,
          url: enterWebsiteManually ? null : values.website,
          companyOverview: enterWebsiteManually ? values.companyOverview : null,
          type: campaignContext.data.campaign.type,
          options: generationOptions,
        });

        toast.success("Updated campaign");

        if (campaignContext.wizard.goToNextStep) {
          await campaignContext.wizard.goToNextStep();
        }

        return true;
      }

      // Generate the campaign using the hook
      generatedCampaign = await generateCampaign({
        type: campaignType.Values.ABM,
        url: enterWebsiteManually ? null : values.website,
        companyOverview: enterWebsiteManually ? values.companyOverview : null,
        options: generationOptions,
      });

      // Show success message
      setShowSuccessAlert(true);

      // Redirect to the campaign details page
      router.push(`/campaigns/${generatedCampaign.id}/campaign-offer`);

      // Intentionally not setting isGenerating to false since user will be redirected
      // Keeping loading state active prevents UI flicker during navigation to campaign offer page
    } catch (error) {
      if (error instanceof AxiosError) {
        // Show error message
        toast.error(
          error.response?.data?.message || "An unexpected error occurred.",
        );
      }
      setIsGenerating(false);
    }
  };

  return (
    <Formik
      initialValues={getInitialFormValues()}
      validationSchema={toFormikValidationSchema(formSchema)}
      onSubmit={handleSubmit}
      enableReinitialize>
      {({ values, isValid, setFieldValue }) =>
        isGenerating ? (
          <ProgressLoaderWithSteps
            loadingText="Generating ABM campaign..."
            description="Please wait while we analyze your target accounts and create a personalized ABM campaign."
            steps={generationSteps}
          />
        ) : (
          <div className="mx-auto max-w-3xl">
            {showSuccessAlert && (
              <Alert variant="success" className="mb-6">
                <AlertTitle>Campaign created successfully!</AlertTitle>
                <AlertDescription>
                  Your ABM marketing campaign draft has been created.
                </AlertDescription>
                <Button
                  variant="soft-success"
                  onClick={() => setShowSuccessAlert(false)}
                  className="mt-4">
                  Dismiss
                </Button>
              </Alert>
            )}

            {campaignGenerationError && (
              <Collapsible defaultOpen>
                <CollapsibleContent>
                  <Alert variant="destructive" className="mb-6">
                    <AlertTitle>Error creating campaign</AlertTitle>
                    <AlertDescription>
                      {campaignGenerationError?.message ??
                        DEFAULT_GENERATION_ERROR_MESSAGE}
                    </AlertDescription>
                    <CollapsibleTrigger asChild>
                      <Button variant="soft-destructive" className="mt-4">
                        Dismiss
                      </Button>
                    </CollapsibleTrigger>
                  </Alert>
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Form */}
            <Card variant="animated" className="p-8">
              <Form>
                {/* Website URL or manual entry section */}
                <CardSection
                  icon={Globe}
                  heading="Your company's website URL"
                  className="mb-8">
                  <Card className="flex flex-col">
                    {enterWebsiteManually ? (
                      <div className="space-y-2">
                        <Field name="companyOverview">
                          {({ field }: FieldProps) => (
                            <Textarea
                              {...field}
                              rows={5}
                              placeholder="Please provide details about your company, product/service, target audience, key selling points, and any competitor information that would help us create a personalized ABM campaign..."
                              className="bg-background text-sm"
                            />
                          )}
                        </Field>
                        <ErrorMessage
                          key="companyOverview"
                          name="companyOverview"
                          component="div"
                          className="text-destructive text-sm"
                        />
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="relative">
                          <Field
                            as={Input}
                            size="lg"
                            placeholder="https://www.example.com"
                            autoFocus
                            className="pr-10"
                            name="website"
                            disabled={isLoadingCompanyDetail}
                          />
                          <div className="text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2">
                            {isLoadingCompanyDetail ? (
                              <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                              <GlobeIcon className="h-5 w-5" />
                            )}
                          </div>
                        </div>

                        <ErrorMessage
                          key="website"
                          name="website"
                          component="div"
                          className="text-destructive text-sm"
                        />
                        <FormDescription className="!mt-2.5 flex items-center text-xs">
                          <Globe className="mr-1.5 h-3.5 w-3.5 text-zinc-500" />
                          We'll analyze your website to better understand your
                          company and tailor the campaign for your leads.
                        </FormDescription>
                      </div>
                    )}
                    <ElegantDivider className="text-muted-foreground my-6 text-sm">
                      or
                    </ElegantDivider>

                    <Button
                      type="button"
                      variant="muted"
                      className="mx-auto"
                      onClick={() =>
                        setEnterWebsiteManually(!enterWebsiteManually)
                      }>
                      {enterWebsiteManually ? (
                        <>
                          <GlobeIcon /> Enter website URL instead
                        </>
                      ) : (
                        <>
                          <PencilLine /> Enter company or product information
                          manually
                        </>
                      )}
                    </Button>
                  </Card>
                </CardSection>

                {/* Select target company domains list */}
                <CardSection
                  icon={Building}
                  heading="Select target company domains list"
                  className="mb-8">
                  <Card className="mt-3 space-y-0">
                    <div className="flex items-end justify-between">
                      <Label className="flex items-center gap-2">
                        <Building className="h-4 w-4" /> Company domains to
                        target
                      </Label>

                      <UploadCSVButton
                        variant="link"
                        className="inline-flex h-auto items-center p-0 text-xs text-white/80 underline hover:text-white"
                        onListCreation={async (listId) => {
                          await setFieldValue("listId", listId);
                        }}>
                        <PlusCircle className="h-3 w-3" />
                        Click here to upload CSV
                      </UploadCSVButton>
                    </div>
                    {isLoadingDomainLists ? (
                      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-zinc-700 bg-white/[0.03] p-4 text-center">
                        <Loader2 className="h-7 w-7 animate-spin" />
                      </div>
                    ) : domainLists?.length ? (
                      <Field name="listId">
                        {({ field, form }: FieldProps) => (
                          <Select
                            name={field.name}
                            value={field.value}
                            onValueChange={(value) => {
                              if (value) {
                                form.setFieldValue(field.name, value);
                              }
                            }}>
                            <SelectTrigger className="bg-background h-11">
                              <SelectValue placeholder="Select a company domains list" />
                            </SelectTrigger>
                            <SelectContent>
                              {domainLists?.length ? (
                                domainLists?.map((list) => (
                                  <SelectItem key={list.id} value={list.id}>
                                    {list.name} ({list.count}{" "}
                                    {list.count === 1 ? "domain" : "domains"})
                                  </SelectItem>
                                ))
                              ) : (
                                <p className="text-muted-foreground text-center text-sm">
                                  No domains lists found
                                </p>
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      </Field>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-zinc-700 bg-white/[0.03] p-6 text-center">
                        <Database className="text-primary/80 h-10 w-10 opacity-70" />
                        <div>
                          <p className="text-foreground/90 font-medium">
                            No domain lists available
                          </p>
                          <p className="text-muted-foreground text-sm">
                            Upload a list of company domains to target for your
                            campaign
                          </p>
                        </div>

                        <UploadCSVButton
                          type="button"
                          className="mt-2 px-4"
                          size="sm"
                          onListCreation={async (listId) => {
                            await setFieldValue("listId", listId);
                          }}>
                          <PlusCircle className="h-4 w-4" />
                          Upload Domain List
                        </UploadCSVButton>
                      </div>
                    )}

                    <ErrorMessage
                      name="listId"
                      component="div"
                      className="text-destructive text-sm"
                    />

                    <Card className="!mt-3 flex flex-row items-start gap-3 bg-white/[0.03] px-3 pb-3.5 pt-4">
                      <Target className="text-foreground/90 h-4 w-4 shrink-0" />
                      <div className="-mt-0.5">
                        <h3 className="text-foreground/90 text-sm">
                          Select the list of company domains you want to target
                          for your ABM campaign.
                        </h3>
                        <p className="text-muted-foreground mt-2 text-xs">
                          These domains will be used to find relevant contacts
                          at those companies and personalize your messaging.
                        </p>
                      </div>
                    </Card>
                  </Card>
                </CardSection>

                {/* Select domains to exclude */}
                <CardSection
                  icon={X}
                  heading="Select domains to exclude (optional)">
                  <Card className="mt-3 space-y-0">
                    <div className="flex items-end justify-between">
                      <Label className="flex items-center gap-2">
                        <X className="h-4 w-4" /> Company domains to exclude
                      </Label>
                      <UploadCSVButton
                        variant="link"
                        className="inline-flex h-auto items-center p-0 text-xs text-white/80 underline hover:text-white"
                        onListCreation={async (listId) => {
                          await setFieldValue("excludeDomainListId", listId);
                        }}>
                        <PlusCircle className="h-3 w-3" />
                        Click here to upload CSV
                      </UploadCSVButton>
                    </div>
                    <Field name="excludeDomainListId">
                      {({ field, form }: FieldProps) => (
                        <Select
                          name={field.name}
                          value={field.value}
                          onValueChange={(value) => {
                            if (value) {
                              form.setFieldValue(field.name, value);
                            }
                          }}>
                          <SelectTrigger className="bg-background h-11">
                            <SelectValue placeholder="Select domains to exclude" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">
                              None (target all domains in the selected list)
                            </SelectItem>
                            {domainLists?.map(
                              (list) =>
                                values.listId !== list.id && (
                                  <SelectItem key={list.id} value={list.id}>
                                    {list.name} ({list.count}{" "}
                                    {list.count === 1 ? "domain" : "domains"})
                                  </SelectItem>
                                ),
                            )}
                          </SelectContent>
                        </Select>
                      )}
                    </Field>

                    <ErrorMessage
                      name="excludeDomainListId"
                      component="div"
                      className="text-destructive text-sm"
                    />

                    <Card className="!mt-3 flex flex-row items-start gap-3 bg-white/[0.03] px-3 pb-3.5 pt-4">
                      <Database className="text-foreground/90 h-4 w-4 shrink-0" />
                      <div className="-mt-0.5">
                        <h3 className="text-foreground/90 text-sm">
                          Optionally select domains to exclude from your
                          targeting.
                        </h3>
                        <p className="text-muted-foreground mt-2 text-xs">
                          Common exclusions include current customers,
                          competitors, or regions you don't want to target.
                        </p>
                      </div>
                    </Card>
                  </Card>
                </CardSection>

                {/* Generate Campaign Button */}
                <div className="mt-10 flex flex-col items-center">
                  <Button
                    type="submit"
                    variant="prominent"
                    className={cn(
                      "mb-6 rounded-xl !bg-gradient-to-r !from-[#2563eb] !to-[#2563eb] text-xl opacity-100 hover:!from-[#1d4ed8] hover:!to-[#1d4ed8]",
                      {
                        "opacity-50":
                          isGenerating || !isValid || !values?.listId,
                      },
                    )}
                    disabled={isGenerating || !isValid || !values?.listId}>
                    {isGenerating ? (
                      <>
                        <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                        Generating Campaign...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-3 h-5 w-5" />
                        Generate ABM Campaign
                      </>
                    )}
                  </Button>

                  <div className="mx-auto flex w-fit items-center justify-between gap-5 border-t border-zinc-800/50 px-6 pt-3 text-xs text-zinc-500">
                    <div className="flex items-center">
                      <div className="mr-1.5 h-1.5 w-1.5 rounded-full bg-white/70"></div>
                      <span>Account-specific content</span>
                    </div>
                    <div className="flex items-center">
                      <div className="mr-1.5 h-1.5 w-1.5 rounded-full bg-white/70"></div>
                      <span>Personalized outreach</span>
                    </div>
                    <div className="flex items-center">
                      <div className="mr-1.5 h-1.5 w-1.5 rounded-full bg-white/70"></div>
                      <span>Better engagement rates</span>
                    </div>
                  </div>
                </div>
              </Form>
            </Card>

            <PrivacyPolicyText />
          </div>
        )
      }
    </Formik>
  );
};
