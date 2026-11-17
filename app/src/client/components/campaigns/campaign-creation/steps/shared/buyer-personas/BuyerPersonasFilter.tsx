// @ts-nocheck - TODO: Add proper type definitions in future
import React, { useState, useEffect } from "react";
import { BsBuildingGear } from "react-icons/bs";
import { LuMapPin, LuSearch } from "react-icons/lu";
import { PiUserCircleLight } from "react-icons/pi";
import { IoIosClose } from "react-icons/io";
import { Plus, ChevronDown, Info } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { BuyerPersonasFormSchema } from "@/client/components/campaigns/campaign-creation/steps/shared/buyer-personas/BuyerPersonasForm";
import { useFormikWithContext } from "../../../hooks/useFormikWithContext";
import { Badge } from "@/client/components/ui/badge";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { useQuery } from "@tanstack/react-query";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { Input } from "@/client/components/ui/input";
import { CompanySize } from "@/client/components/company-size/CompanySize";
import { CompanySizes } from "@instasdr/db";

// Safe logger that only runs in development
const safeLog = (message: string, data?: unknown): void => {
  if (process.env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.log(message, data);
  }
};
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import toast from "react-hot-toast";
import { useUpdateCampaign } from "@/client/api/mutations/campaign";
import { useUpdateCampaignCompany } from "@/client/api/mutations/campaign";
import { TagInput } from "@/client/components/forms/components/TagInput";

// Add BuyerPersona interface
interface BuyerPersona {
  job_titles: string[];
  persona_name?: string;
  selected?: boolean;
  title?: string;
  [key: string]: unknown; // For any additional properties
}

export const jobTitles = [
  "Business Development Representative",
  "Chief Marketing Officer",
  "Director of Marketing",
  "Marketing Specialist",
  "Sales Manager",
  "Vice President of Sales",
  "Manager",
  "Project manager",
  "Teacher",
  "Owner",
  "Student",
  "Director",
  "Software engineer",
  "Consultant",
  "Account manager",
  "Engineer",
  "Professor",
  "Sales manager",
  "Sales",
  "Partner",
  "Associate",
  "President",
  "Administrative assistant",
  "Supervisor",
  "General manager",
  "Realtor",
];

export const locations = [
  "United States",
  "Americas",
  "North America",
  "Dallas/Fort Worth Area",
  "Greater Houston Area",
  "Europe",
  "European Union",
  "Germany",
  "Miami/Fort Lauderdale Area",
  "California, US",
  "United Kingdom",
  "Greater Denver Area",
  "San Francisco Bay Area",
  "Greater Los Angeles Area",
  "Greater Philadelphia Area",
  "Texas, US",
  "Greater New York City Area",
];

type FilterCategory = {
  key: keyof FiltersState;
  title: string;
  icon: React.ElementType;
  buttonText: string;
  isDisabledIfAccountFitFiltersAreEnabled: boolean;
};
export type FiltersState = {
  // industries: string[];
  company_sizes: string[];
  locations: string[];
  job_titles: string[];
};
const _filterCategories: FilterCategory[] = [
  {
    key: "company_sizes",
    title: "Company Sizes",
    icon: BsBuildingGear,
    buttonText: "Add size",
    isDisabledIfAccountFitFiltersAreEnabled: true,
  },
  {
    key: "locations",
    title: "Locations",
    icon: LuMapPin,
    buttonText: "Add location",
    isDisabledIfAccountFitFiltersAreEnabled: false,
  },
  {
    key: "job_titles",
    title: "Job Titles",
    icon: PiUserCircleLight,
    buttonText: "Add title",
    isDisabledIfAccountFitFiltersAreEnabled: false,
  },
];
type _FilterKey = "company_sizes" | "job_titles" | "locations";

// Define a proper type for the search request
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

type BuyerPersonaFilterProps = {
  onSearchLeads: (searchRequest?: SearchLeadRequest) => Promise<void>;
};

const companySizesList = [
  { value: "1-10", label: "1-10 employees" },
  { value: "11-50", label: "11-50 employees" },
  { value: "51-100", label: "51-100 employees" },
  { value: "101-500", label: "101-500 employees" },
  { value: "501-1000", label: "501-1,000 employees" },
  { value: "1001-5000", label: "1,001-5,000 employees" },
  { value: "5000+", label: "5,000+ employees" },
];

const jobSeniorityList = [
  { value: "owner", label: "Owner" },
  { value: "founder", label: "Founder" },
  { value: "c_suite", label: "C Suite" },
  { value: "partner", label: "Partner" },
  { value: "vp", label: "VP" },
  { value: "head", label: "Head" },
  { value: "director", label: "Director" },
  { value: "manager", label: "Manager" },
  { value: "senior", label: "Senior" },
  { value: "entry", label: "Entry" },
  { value: "intern", label: "Intern" },
];

const similarTitleOptions = [
  { value: "true", label: "True" },
  { value: "false", label: "False" },
];

type JobTitlesState = {
  [key: number]: string[];
};

function BuyerPersonaFilter({ onSearchLeads }: BuyerPersonaFilterProps) {
  const {
    state: { isViewOnly },
    data: { campaign },
    loaders: { isSearchingLeads },
  } = useCampaignCreationContext();

  const { mutateAsync: updateCampaign } = useUpdateCampaign();
  const { mutateAsync: updateCampaignCompany } = useUpdateCampaignCompany();

  // State to track the entire search process including credit checks
  const [isProcessingSearch, setIsProcessingSearch] = useState(false);

  const formik = useFormikWithContext<BuyerPersonasFormSchema>({
    initialValues: {
      job_titles: (() => {
        // Get all job titles from all sources
        const allJobTitles: string[] = [];

        // From campaign.offer[0].buyer_personas
        if (campaign?.offer?.[0]?.buyer_personas) {
          campaign.offer[0].buyer_personas.forEach((persona: BuyerPersona) => {
            if (persona.job_titles && Array.isArray(persona.job_titles)) {
              allJobTitles.push(...persona.job_titles);
            }
          });
        }

        // From campaign.campaign_company.buyer_personas (backup source)
        if (campaign?.campaign_company?.buyer_personas) {
          campaign.campaign_company.buyer_personas.forEach(
            (persona: BuyerPersona) => {
              if (
                "job_titles" in persona &&
                Array.isArray(persona.job_titles)
              ) {
                // Add any job titles not already in the list
                persona.job_titles.forEach((title) => {
                  if (!allJobTitles.includes(title)) {
                    allJobTitles.push(title);
                  }
                });
              }
            },
          );
        }

        return allJobTitles;
      })(),
      company_sizes: campaign?.campaign_company?.company_sizes || [],
      person_locations: campaign?.campaign_company?.locations || [],
      organization_locations:
        campaign?.campaign_company?.organization_locations || [],
      use_account_fit_filters: !!campaign?.account_fit_analysis,
      include_similar_titles:
        campaign?.campaign_company?.include_similar_titles ?? true,
      job_seniorities: campaign?.campaign_company?.job_seniorities || [],
      selected_buyer_persona_names:
        campaign?.offer?.[0]?.buyer_personas
          ?.map((p: BuyerPersona) => p.persona_name)
          .filter(
            (name: string | undefined): name is string =>
              typeof name === "string",
          ) || [],
    },
    onSubmit: async () => {
      try {
        const newOffer = [...campaign.offer];
        const firstOffer = newOffer[0];

        if (firstOffer?.buyer_personas) {
          const updatedPersonas = firstOffer.buyer_personas.map(
            (persona: BuyerPersona, index: number) => ({
              ...persona,
              job_titles: personaJobTitles[index] || [],
            }),
          );

          newOffer[0] = {
            ...firstOffer,
            buyer_personas: updatedPersonas,
          };

          while (newOffer.length < 4) {
            newOffer.push({
              ...firstOffer,
              buyer_personas: updatedPersonas,
            });
          }

          await updateCampaign({
            id: campaign.id,
            offer: newOffer.slice(0, 4) as [
              (typeof newOffer)[0],
              (typeof newOffer)[0],
              (typeof newOffer)[0],
              (typeof newOffer)[0],
            ],
          });

          if (campaign.campaign_company) {
            await updateCampaignCompany({
              id: campaign.campaign_company.id,
              campaign_id: campaign.id,
              job_titles: formik.values.job_titles,
              company_sizes: formik.values.company_sizes || [],
              locations: formik.values.person_locations || [],
              organization_locations:
                formik.values.organization_locations || [],
              include_similar_titles: formik.values.include_similar_titles,
              job_seniorities: formik.values.job_seniorities || [],
            });
          }
        }
      } catch (_error) {
        toast.error("Failed to update campaign");
      }
    },
  });

  const { values, setFieldValue } = formik;

  const [personaJobTitles, setPersonaJobTitles] = useState<JobTitlesState>(
    () => {
      const initial: JobTitlesState = {};
      if (campaign?.offer?.[0]?.buyer_personas) {
        campaign.offer[0].buyer_personas.forEach(
          (persona: BuyerPersona, index: number) => {
            initial[index] = persona.job_titles || [];
          },
        );
      }
      return initial;
    },
  );

  useEffect(() => {
    if (campaign?.offer?.[0]?.buyer_personas) {
      const newJobTitles: JobTitlesState = {};
      campaign.offer[0].buyer_personas.forEach(
        (persona: BuyerPersona, index: number) => {
          newJobTitles[index] = persona.job_titles || [];
        },
      );
      setPersonaJobTitles(newJobTitles);
    }
  }, [campaign?.offer]);

  const accountSearchEnabled = !!campaign.account_fit_analysis;

  const addCompanySize = (companySize: CompanySizes) => {
    const companySizes = [...(values.company_sizes ?? [])];
    if (!companySizes.includes(companySize)) {
      companySizes.push(companySize);
      setFieldValue("company_sizes", companySizes);
    }
  };

  const addJobSeniority = (seniority: string) => {
    const jobSeniorities = [...(values.job_seniorities ?? [])];
    if (!jobSeniorities.includes(seniority)) {
      jobSeniorities.push(seniority);
      setFieldValue("job_seniorities", jobSeniorities);
    }
  };

  const removeCompanySize = (companySize: CompanySizes) => {
    const companySizes = [...(values.company_sizes ?? [])];
    const index = companySizes.indexOf(companySize);
    if (index !== -1) {
      companySizes.splice(index, 1);
      setFieldValue("company_sizes", companySizes);
    }
  };

  const removeJobSeniority = (seniority: string) => {
    const jobSeniorities = [...(values.job_seniorities ?? [])];
    const index = jobSeniorities.indexOf(seniority);
    if (index !== -1) {
      jobSeniorities.splice(index, 1);
      setFieldValue("job_seniorities", jobSeniorities);
    }
  };

  const removeLocation = (location: string) => {
    const locations = [...(values.person_locations ?? [])];
    const index = locations.indexOf(location);
    if (index !== -1) {
      locations.splice(index, 1);
      setFieldValue("person_locations", locations);
    }
  };

  const _addJobTitle = async (personaIndex: number, jobTitle: string) => {
    if (jobTitle && campaign?.offer?.[0]?.buyer_personas?.[personaIndex]) {
      const currentJobTitles = personaJobTitles[personaIndex] || [];
      if (currentJobTitles.includes(jobTitle)) {
        return;
      }

      setPersonaJobTitles((prev) => ({
        ...prev,
        [personaIndex]: [...(prev[personaIndex] || []), jobTitle],
      }));

      const newOffer = [...campaign.offer];
      const firstOffer = newOffer[0];
      if (firstOffer?.buyer_personas) {
        const updatedPersonas = firstOffer.buyer_personas.map(
          (p: BuyerPersona, idx) =>
            idx === personaIndex
              ? {
                  ...p,
                  job_titles: [...p.job_titles, jobTitle],
                }
              : p,
        );
        newOffer[0] = {
          ...firstOffer,
          buyer_personas: updatedPersonas,
        };

        const allJobTitles =
          newOffer[0].buyer_personas?.flatMap((p) => p.job_titles || []) || [];
        setFieldValue("job_titles", allJobTitles);
        setFieldValue("offer", newOffer);
      }
    }
  };

  const _removeJobTitle = async (personaIndex: number, jobTitle: string) => {
    if (campaign?.offer?.[0]?.buyer_personas) {
      setPersonaJobTitles((prev) => ({
        ...prev,
        [personaIndex]: (prev[personaIndex] || []).filter(
          (t) => t !== jobTitle,
        ),
      }));

      const newOffer = [...campaign.offer];
      const firstOffer = newOffer[0];
      if (firstOffer?.buyer_personas) {
        const updatedPersonas = firstOffer.buyer_personas.map(
          (p: BuyerPersona, idx) =>
            idx === personaIndex
              ? {
                  ...p,
                  job_titles: p.job_titles.filter((t) => t !== jobTitle),
                }
              : p,
        );
        newOffer[0] = {
          ...firstOffer,
          buyer_personas: updatedPersonas,
        };

        const allJobTitles =
          newOffer[0].buyer_personas?.flatMap((p) => p.job_titles || []) || [];
        setFieldValue("job_titles", allJobTitles);
        setFieldValue("offer", newOffer);
      }
    }
  };

  // Add a function to reset all job titles
  const _resetAllJobTitles = async () => {
    if (campaign?.offer?.[0]?.buyer_personas) {
      // Reset personaJobTitles state
      const resetState: JobTitlesState = {};
      campaign.offer[0].buyer_personas.forEach((_, index) => {
        resetState[index] = [];
      });
      setPersonaJobTitles(resetState);

      // Reset job titles in the campaign offer
      const newOffer = [...campaign.offer];
      const firstOffer = newOffer[0];
      if (firstOffer?.buyer_personas) {
        const updatedPersonas = firstOffer.buyer_personas.map((persona) => ({
          ...persona,
          job_titles: [],
        }));

        newOffer[0] = {
          ...firstOffer,
          buyer_personas: updatedPersonas,
        };

        // Update the remaining offers
        for (let i = 1; i < newOffer.length; i++) {
          if (newOffer[i]) {
            newOffer[i] = {
              ...newOffer[i],
              buyer_personas: updatedPersonas,
            };
          }
        }

        // Reset formik values
        await setFieldValue("job_titles", []);
        await setFieldValue("offer", newOffer);
      }
    }
  };

  const handleKeyPressLocation = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addLocation();
    }
  };

  const toggleIncludeSimilarTitles = (value: boolean) => {
    if (values.include_similar_titles !== value) {
      setFieldValue("include_similar_titles", value);
    }
  };

  const { data: leadSearchFeatureData, refetch: refetchLeadSearchFeatureData } =
    useQuery(featureCheckApi.check(["leadSearch"]));

  const { open: openModal } = useCreditCheckModal({
    ...leadSearchFeatureData,
  });

  const handleSearchLeads = async () => {
    setIsProcessingSearch(true);

    try {
      const { data: freshLeadSearchData } =
        await refetchLeadSearchFeatureData();

      if (!freshLeadSearchData?.allowed) {
        openModal(freshLeadSearchData);
        setIsProcessingSearch(false);
        return;
      }
      // IMPORTANT: Log what's in personaJobTitles at this moment to debug
      safeLog(
        "Current personaJobTitles in UI:",
        JSON.parse(JSON.stringify(personaJobTitles)),
      );

      // Get current job titles directly from the CURRENT personaJobTitles state
      // This is the most up-to-date source of truth from what the user sees in the UI
      const currentJobTitles = Object.values(personaJobTitles)
        .flat()
        .filter((title) => title.trim() !== "");

      safeLog("Sending these job titles to search:", currentJobTitles);

      // Check if we have any job titles
      if (currentJobTitles.length === 0) {
        toast.error("At least one job title is required to search leads");
        setIsProcessingSearch(false);
        return;
      }

      // IMPORTANT: Force update formik values
      await setFieldValue("job_titles", currentJobTitles);
      formik.setValues(
        {
          ...formik.values,
          job_titles: currentJobTitles,
        },
        true,
      );

      // Force-update the campaign object
      const newOffer = [...campaign.offer];
      const firstOffer = newOffer[0];

      if (firstOffer?.buyer_personas) {
        // Update ALL personas with the current job titles (from personaJobTitles)
        const updatedPersonas = firstOffer.buyer_personas.map(
          (persona: BuyerPersona, index: number) => ({
            ...persona,
            job_titles: personaJobTitles[index] || [],
          }),
        );

        newOffer[0] = {
          ...firstOffer,
          buyer_personas: updatedPersonas,
        };

        // Update all offers to ensure consistency
        for (let i = 1; i < newOffer.length; i++) {
          if (newOffer[i]) {
            newOffer[i] = {
              ...newOffer[i],
              buyer_personas: updatedPersonas,
            };
          }
        }

        // Update campaign company first
        if (campaign.campaign_company) {
          await updateCampaignCompany({
            id: campaign.campaign_company.id,
            campaign_id: campaign.id,
            job_titles: currentJobTitles,
            locations: values.person_locations,
            organization_locations: values.organization_locations,
            company_sizes: values.company_sizes,
            job_seniorities: values.job_seniorities,
            include_similar_titles: values.include_similar_titles,
          });
        }

        // Then update campaign offer
        await updateCampaign({
          id: campaign.id,
          offer: newOffer.slice(0, 4) as [
            (typeof newOffer)[0],
            (typeof newOffer)[0],
            (typeof newOffer)[0],
            (typeof newOffer)[0],
          ],
        });

        // Create a direct copy of the request object to avoid any reference issues
        const searchRequest = {
          jobTitles: [...currentJobTitles], // Create a new array to avoid reference issues
          companySizes: !accountSearchEnabled
            ? [...(values.company_sizes || [])]
            : undefined,
          personLocations: [...(values.person_locations || [])],
          organizationLocations: !accountSearchEnabled
            ? [...(values.organization_locations || [])]
            : undefined,
          includeLeadsOnlyFromAccountFits: accountSearchEnabled,
          includeSimilarTitles: values.include_similar_titles,
          jobSeniorities: [...(values.job_seniorities || [])],
          existingUserAddedPersonas: campaign.campaign_company.buyer_personas
            .filter((persona: BuyerPersona) => persona.isUserAdded)
            .map((p) => ({ ...p })),
        };

        // Pass the searchRequest to the handleSearchLeads function in BuyerPersonasForm
        // This ensures that our updated job titles are used, not the ones from formik values
        await onSearchLeads(searchRequest);
      }
    } catch (error) {
      // Safe error logging
      if (process.env.NODE_ENV !== "production") {
        // eslint-disable-next-line no-console
        console.error("Error during lead search:", error);
      }
      toast.error("Failed to update campaign");
    } finally {
      setIsProcessingSearch(false);
    }
  };

  const addLocation = () => {
    const locationInput = document.getElementById(
      "location-input",
    ) as HTMLInputElement;
    if (locationInput && locationInput.value) {
      const location = locationInput.value.trim();
      if (
        location &&
        values.person_locations &&
        !values.person_locations.includes(location)
      ) {
        const locations = [...values.person_locations, location];
        setFieldValue("person_locations", locations);
        locationInput.value = "";
      }
    }
  };

  const addOrganizationLocation = () => {
    const locationInput = document.getElementById(
      "organization-location-input",
    ) as HTMLInputElement;
    if (locationInput && locationInput.value) {
      const location = locationInput.value.trim();
      if (
        location &&
        values.organization_locations &&
        !values.organization_locations.includes(location)
      ) {
        const locations = [...values.organization_locations, location];
        setFieldValue("organization_locations", locations);
        locationInput.value = "";
      }
    }
  };

  const removeOrganizationLocation = (location: string) => {
    const locations = [...(values.organization_locations ?? [])];
    const index = locations.indexOf(location);
    if (index !== -1) {
      locations.splice(index, 1);
      setFieldValue("organization_locations", locations);
    }
  };

  const handleKeyPressOrganizationLocation = (
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addOrganizationLocation();
    }
  };

  return (
    <div className="flex h-full max-h-full flex-col">
      {/* Scrollable filter content */}
      <div className="relative isolate flex-1 overflow-y-auto rounded-lg border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-900 p-5 pr-1 shadow-lg shadow-black/30 backdrop-blur-[10px]">
        <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-zinc-950/5 to-zinc-900/5 opacity-70"></div>
        {/* --- FILTER FIELDS (all content above the button) --- */}
        <div className="relative mb-4">
          {(campaign?.offer?.[0]?.buyer_personas || []).map(
            (persona, personaIndex) => (
              <div key={personaIndex} className="mb-4">
                <div className="mb-2.5 flex items-center gap-1">
                  <label className="text-sm font-medium text-white">
                    Persona {personaIndex + 1}{" "}
                    {persona?.persona_name ? `- ${persona?.persona_name}` : ""}{" "}
                    - Job Titles
                    {personaIndex === 0 && (
                      <span className="text-red-500">*</span>
                    )}
                  </label>
                </div>

                <TagInput
                  value={personaJobTitles[personaIndex] || []}
                  onChange={async (newJobTitles) => {
                    safeLog(
                      `Persona ${personaIndex} job titles changed:`,
                      newJobTitles,
                    );

                    // 1. Update the local state
                    setPersonaJobTitles((prev) => {
                      const updated = {
                        ...prev,
                        [personaIndex]: newJobTitles,
                      };
                      safeLog("Updated personaJobTitles state:", updated);
                      return updated;
                    });

                    // 2. Update campaign offer
                    if (campaign?.offer?.[0]?.buyer_personas) {
                      try {
                        const newOffer = [...campaign.offer];
                        const firstOffer = newOffer[0];

                        if (firstOffer?.buyer_personas) {
                          const updatedPersonas = firstOffer.buyer_personas.map(
                            (p, idx) =>
                              idx === personaIndex
                                ? {
                                    ...p,
                                    job_titles: newJobTitles,
                                  }
                                : p,
                          );

                          // Update the first offer
                          newOffer[0] = {
                            ...firstOffer,
                            buyer_personas: updatedPersonas,
                          };

                          // Update all job titles in formik
                          const allJobTitles = updatedPersonas.flatMap(
                            (p) => p.job_titles || [],
                          );

                          // Apply updates immediately
                          await Promise.all([
                            // Update formik values directly
                            setFieldValue("job_titles", allJobTitles, true),

                            // Update campaign company in backend
                            updateCampaignCompany({
                              id: campaign.campaign_company.id,
                              campaign_id: campaign.id,
                              job_titles: allJobTitles,
                            }).catch((err) => {
                              // Safe error logging
                              if (process.env.NODE_ENV !== "production") {
                                // eslint-disable-next-line no-console
                                console.error(
                                  "Error updating campaign company:",
                                  err,
                                );
                              }
                            }),

                            // Update campaign offer in backend
                            updateCampaign({
                              id: campaign.id,
                              offer: newOffer.slice(0, 4) as [
                                (typeof newOffer)[0],
                                (typeof newOffer)[0],
                                (typeof newOffer)[0],
                                (typeof newOffer)[0],
                              ],
                            }).catch((err) => {
                              // Safe error logging
                              if (process.env.NODE_ENV !== "production") {
                                // eslint-disable-next-line no-console
                                console.error(
                                  "Error updating campaign offer:",
                                  err,
                                );
                              }
                            }),
                          ]);

                          safeLog("Updates applied successfully");
                        }
                      } catch (error) {
                        // Safe error logging
                        if (process.env.NODE_ENV !== "production") {
                          // eslint-disable-next-line no-console
                          console.error("Error in onChange handler:", error);
                        }
                      }
                    }
                  }}
                  placeholder="Add job titles"
                  disabled={isViewOnly}
                  helpText="Press Enter or comma to add a job title"
                />
              </div>
            ),
          )}
        </div>

        <div className="relative mb-4">
          <div className="mb-1.5 flex items-center gap-1">
            <label className="text-sm font-medium text-white">
              Include similar job titles
            </label>
          </div>
          <div className="space-y-2">
            <div className="text-xs">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={isViewOnly}
                    className="focus-visible:ring-ring hover:bg-accent hover:text-accent-foreground dropdown-trigger inline-flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-800/90 px-4 py-2 text-sm font-normal text-white transition-colors focus-visible:outline-none focus-visible:ring-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0">
                    <span>
                      {values.include_similar_titles ? "True" : "False"}
                    </span>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 border-zinc-700 bg-zinc-800">
                  <DropdownMenuGroup>
                    {similarTitleOptions.map((option) => (
                      <DropdownMenuItem
                        key={option.value}
                        className="cursor-pointer text-zinc-300 hover:bg-zinc-700 hover:text-white"
                        onClick={() =>
                          toggleIncludeSimilarTitles(option.value === "true")
                        }>
                        {option.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        <div className="relative mb-4">
          <div className="mb-1.5 flex items-center gap-1">
            <label className="text-sm font-medium text-white">
              Job Seniority <span className="text-zinc-400">(Optional)</span>
            </label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-4 w-4 cursor-help text-zinc-400" />
                </TooltipTrigger>
                <TooltipContent className="max-w-sm border-zinc-700 bg-zinc-800 p-3 text-zinc-200">
                  <p>
                    Filters leads by their current job level within their
                    organization. Selecting multiple seniority levels expands
                    your search. Works best when combined with job titles to
                    find specific roles at certain levels. If conflicting with
                    job titles, job titles will take priority.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="space-y-2">
            <div className="text-xs">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    type="button"
                    disabled={isViewOnly}
                    className="focus-visible:ring-ring hover:bg-accent hover:text-accent-foreground dropdown-trigger inline-flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-800/90 px-4 py-2 text-sm font-normal text-white transition-colors focus-visible:outline-none focus-visible:ring-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0">
                    <span>Select seniority levels</span>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 border-zinc-700 bg-zinc-800">
                  <DropdownMenuLabel className="text-zinc-300">
                    Job Seniority Levels
                  </DropdownMenuLabel>
                  <DropdownMenuGroup>
                    {jobSeniorityList.map((seniority) => (
                      <DropdownMenuItem
                        key={seniority.value}
                        className="cursor-pointer text-zinc-300 hover:bg-zinc-700 hover:text-white"
                        onClick={() => addJobSeniority(seniority.value)}>
                        {seniority.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {values.job_seniorities?.map((seniority: string) => {
              const seniorityItem = jobSeniorityList.find(
                (item) => item.value === seniority,
              );
              return (
                <Badge
                  key={seniority}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-zinc-300 hover:bg-zinc-700">
                  {seniorityItem?.label || seniority}
                  <IoIosClose
                    onClick={() => {
                      if (isViewOnly) {
                        return;
                      }
                      removeJobSeniority(seniority);
                    }}
                    className="ml-1 h-4 w-4 cursor-pointer rounded-full text-zinc-300 hover:bg-zinc-600"
                  />
                </Badge>
              );
            })}
          </div>
        </div>

        <div className="relative mb-4">
          <div className="mb-1.5 flex items-center gap-1">
            <label className="text-sm font-medium text-white">
              Lead locations <span className="text-zinc-400">(Optional)</span>
            </label>
          </div>
          <div className="mb-2 grid grid-cols-[1fr_44px] gap-2">
            <Input
              id="location-input"
              placeholder="Add locations"
              className="h-9 border-zinc-700 bg-zinc-800 text-white placeholder:text-zinc-500"
              onKeyDown={handleKeyPressLocation}
              disabled={isViewOnly}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={addLocation}
              type="button"
              disabled={isViewOnly}
              className="h-9 w-10 min-w-[36px] border-zinc-700 bg-zinc-800 p-0">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {values.person_locations?.map((location: string) => (
              <Badge
                key={location}
                className="rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-zinc-300 hover:bg-zinc-700">
                {location}
                <IoIosClose
                  onClick={() => {
                    if (isViewOnly) {
                      return;
                    }
                    removeLocation(location);
                  }}
                  className="ml-1 h-4 w-4 cursor-pointer rounded-full text-zinc-300 hover:bg-zinc-600"
                />
              </Badge>
            ))}
          </div>
        </div>

        {!accountSearchEnabled && (
          <div className="relative mb-4">
            <div className="mb-1.5 flex items-center gap-1">
              <label className="text-sm font-medium text-white">
                Company locations{" "}
                <span className="text-zinc-400">(Optional)</span>
              </label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 cursor-help text-zinc-400" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-sm border-zinc-700 bg-zinc-800 p-3 text-zinc-200">
                    <p>
                      Filter by company headquarters location. If a company has
                      several office locations, results are still based on the
                      headquarters location.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="mb-2 grid grid-cols-[1fr_44px] gap-2">
              <Input
                id="organization-location-input"
                placeholder="Add company locations"
                className="h-9 border-zinc-700 bg-zinc-800 text-white placeholder:text-zinc-500"
                onKeyDown={handleKeyPressOrganizationLocation}
                disabled={isViewOnly}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={addOrganizationLocation}
                type="button"
                disabled={isViewOnly}
                className="h-9 w-10 min-w-[36px] border-zinc-700 bg-zinc-800 p-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {values.organization_locations?.map((location: string) => (
                <Badge
                  key={location}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-zinc-300 hover:bg-zinc-700">
                  {location}
                  <IoIosClose
                    onClick={() => {
                      if (isViewOnly) {
                        return;
                      }
                      removeOrganizationLocation(location);
                    }}
                    className="ml-1 h-4 w-4 cursor-pointer rounded-full text-zinc-300 hover:bg-zinc-600"
                  />
                </Badge>
              ))}
            </div>
          </div>
        )}

        {!accountSearchEnabled && (
          <div className="relative mb-4">
            <div className="mb-1.5 flex items-center gap-1">
              <label className="text-sm font-medium text-white">
                Company Sizes <span className="text-zinc-400">(Optional)</span>
              </label>
            </div>
            <div className="space-y-2">
              <div className="text-xs">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      disabled={isViewOnly}
                      variant="outline"
                      type="button"
                      className="focus-visible:ring-ring hover:bg-accent hover:text-accent-foreground dropdown-trigger inline-flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-800/90 px-4 py-2 text-sm font-normal text-white transition-colors focus-visible:outline-none focus-visible:ring-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0">
                      <span>Select company sizes</span>
                      <ChevronDown className="h-4 w-4 opacity-50" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 border-zinc-700 bg-zinc-800">
                    <DropdownMenuLabel className="text-zinc-300">
                      Company Sizes
                    </DropdownMenuLabel>
                    <DropdownMenuGroup>
                      {companySizesList.map((companySize) => (
                        <DropdownMenuItem
                          key={companySize.value}
                          className="cursor-pointer text-zinc-300 hover:bg-zinc-700 hover:text-white"
                          onClick={() =>
                            addCompanySize(companySize.value as CompanySizes)
                          }>
                          {companySize.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {values.company_sizes?.map((companySize: string) => {
                const _companySizeItem = companySizesList.find(
                  (item) => item.value === companySize,
                );
                return (
                  <Badge
                    key={companySize}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 px-2 py-1 text-zinc-300 hover:bg-zinc-700">
                    <CompanySize size={companySize} />
                    <IoIosClose
                      onClick={() => {
                        if (isViewOnly) {
                          return;
                        }
                        removeCompanySize(companySize as CompanySizes);
                      }}
                      className="ml-1 h-4 w-4 cursor-pointer rounded-full text-zinc-300 hover:bg-zinc-600"
                    />
                  </Badge>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {/* Sticky button at the bottom */}
      <div className="sticky bottom-0 z-10 border-t border-zinc-700/40 bg-zinc-900 pb-2 pt-4">
        <Button
          type="button"
          className="flex h-12 w-full items-center justify-center gap-2 bg-emerald-700 text-white hover:bg-emerald-600 disabled:opacity-50"
          onClick={handleSearchLeads}
          disabled={
            isViewOnly ||
            values.job_titles.length === 0 ||
            isSearchingLeads ||
            isProcessingSearch
          }>
          {isSearchingLeads || isProcessingSearch ? (
            <div className="flex items-center gap-2">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
              <span>Searching...</span>
            </div>
          ) : (
            <>
              <LuSearch className="h-5 w-5" />
              <span>Search Leads</span>
            </>
          )}
        </Button>
        {values.job_titles.length === 0 && (
          <div className="mt-2 text-center text-xs text-red-400">
            At least one job title is required
          </div>
        )}
      </div>
    </div>
  );
}

export default BuyerPersonaFilter;
