"use client";

import React, { useState } from "react";
import { CampaignRow, campaignStatus, campaignType } from "@instasdr/db";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { Alert } from "../../ui/alert";
import { invalidateAllCampaignQueries } from "@/client/api/query-keys/campaign";
import toast from "react-hot-toast";
import { queryClient } from "@/client/components/LayoutClient";
import { useAddLeadsToCampaign } from "@/client/api/mutations/campaign";
import { AxiosError } from "axios";
import { CsvRow, CsvHeader } from "@/common/models/api/lists";
import { AddLeadsToCampaignBody } from "@/common/models/api/campaigns/crud";
import { EntityImportContainer } from "@/client/components/lists/import/EntityImportContainer";
import { useFormik } from "formik";
import { ListFormSchema } from "@/client/components/forms/list/ListCreationForm";
import { SelectOption } from "@/client/components/forms/components/Select";
import { ValidationError } from "@/client/components/lists/import/ContactImport";
import { useQuery } from "@tanstack/react-query";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { z } from "zod";
import isURL from "validator/lib/isURL";
import { getDomainFromUrl } from "@/common/utils/string";
import { DomainListDialog } from "@/client/components/lists/import/DomainListDialog";
import { AlertCircle } from "lucide-react";
import { Text } from "@/client/components/ui/text";

interface AddLeadsToExistingCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  campaign: Pick<CampaignRow, "id" | "type" | "name" | "status">;
  onSuccess: (newLeadsCount?: number) => void;
}

const contactsDefaultColumns: SelectOption<string>[] = [
  { label: "Email", value: "email" },
  { label: "Name", value: "name" },
  { label: "First Name", value: "first_name" },
  { label: "Last Name", value: "last_name" },
  { label: "Company Name", value: "company_name" },
  { label: "LinkedIn", value: "linkedin_url" },
  { label: "Phone", value: "phone_number" },
  { label: "Website", value: "website_url" },
  { label: "Job Title", value: "job_title" },
  { label: "Country", value: "country" },
];

const domainDefaultColumns: SelectOption<string>[] = [
  { label: "Domain", value: "domain" },
  { label: "Company name", value: "company_name" },
  { label: "Company LinkedIn URL", value: "company_linkedin_url" },
];

const listNameSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9_\- ]*$/,
    "Only alphabets, numbers, underscore, hyphen and spaces are allowed",
  )
  .max(50, "List Name must be 50 characters or less");

const getInvalidDomainsMessage = (numberOfInvalidDomains: number) => {
  return numberOfInvalidDomains === 1
    ? "There is 1 invalid domain in your file. You can either upload the file again with only valid domains or skip the invalid ones by clicking 'Continue'."
    : `There are ${numberOfInvalidDomains} invalid domains in your file. You can either upload the file again with only valid domains or skip the invalid ones by clicking 'Continue'.`;
};

export function AddLeadsToExistingCampaignModal({
  isOpen,
  onClose,
  campaign,
  onSuccess,
}: AddLeadsToExistingCampaignModalProps) {
  const { data: subscription } = useQuery(subscriptionApi.current);
  const [shouldResumeCampaign, setShouldResumeCampaign] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"include" | "exclude">("include");
  const [includeData, setIncludeData] = useState<{
    data: CsvRow[];
    headers: CsvHeader[];
  } | null>(null);
  const [excludeData, setExcludeData] = useState<{
    data: CsvRow[];
    headers: CsvHeader[];
  } | null>(null);
  const [includeInvalidDomains, setIncludeInvalidDomains] = useState<CsvRow[]>(
    [],
  );
  const [includeDuplicateDomains, setIncludeDuplicateDomains] = useState<
    string[]
  >([]);
  const [excludeInvalidDomains, setExcludeInvalidDomains] = useState<CsvRow[]>(
    [],
  );
  const [excludeDuplicateDomains, setExcludeDuplicateDomains] = useState<
    string[]
  >([]);

  const { mutateAsync: addLeadsToCampaign, isPending } =
    useAddLeadsToCampaign();

  const isCsvCampaign = [
    campaignType.Values.LinkedIn,
    campaignType.Values["LinkedIn CSV Upload"],
    campaignType.Values["Existing leads"],
  ].includes(
    campaign.type as
      | typeof campaignType.Values.LinkedIn
      | (typeof campaignType.Values)["LinkedIn CSV Upload"]
      | (typeof campaignType.Values)["Existing leads"],
  );

  const isAbmCampaign = campaign.type === campaignType.Values.ABM;

  const formik = useFormik<ListFormSchema>({
    initialValues: {
      name: "",
      error: undefined,
    },
    validate: async (values) => {
      const errors: { name?: string; error?: string } = {};

      if (!values.name) {
        errors.name = "List name is required";
      } else {
        try {
          await listNameSchema.parseAsync(values.name);
        } catch (err) {
          if (err instanceof z.ZodError) {
            errors.name = err.errors[0].message;
          }
        }
      }

      return errors;
    },
    onSubmit: () => {},
    validateOnChange: true,
    validateOnBlur: true,
  });

  const processData = (data: CsvRow[], columns: CsvHeader[]) => {
    const domainColumnIndex = columns.findIndex(
      (col) => col.fieldName === "domain",
    );

    if (domainColumnIndex !== -1) {
      const domainColumn = columns[domainColumnIndex];
      const domainColumnName = domainColumn.headerName ?? "domain";
      const invalidDomains = data.filter((row) => {
        if (typeof row[domainColumnName] !== "string") {
          return true;
        }

        const domain = getDomainFromUrl(row[domainColumnName]);

        if (!domain) {
          return true;
        }

        return !isURL(domain, {
          require_protocol: false,
          protocols: ["http", "https"],
        });
      });

      const domainsMap: Record<string, string[]> = {};
      const duplicateDomainsList: string[] = [];
      const uniqueData = data.filter((row) => {
        if (typeof row[domainColumnName] !== "string") {
          return false;
        }

        const domain = getDomainFromUrl(row[domainColumnName]);

        if (!domain) {
          return false;
        }

        const isDomainValid = isURL(domain, {
          require_protocol: false,
          protocols: ["http", "https"],
        });

        if (!isDomainValid) {
          return false;
        }

        if (domainsMap[domain]) {
          const isFirstOccurrence = domainsMap[domain].length === 1;

          domainsMap[domain].push(row[domainColumnName] as string);

          const duplicateDomains = isFirstOccurrence
            ? domainsMap[domain]
            : [row[domainColumnName] as string];

          duplicateDomainsList.push(...duplicateDomains);
          return false;
        }

        domainsMap[domain] = [row.domain as string];
        return true;
      });

      return {
        uniqueData,
        invalidDomains,
        duplicateDomains: duplicateDomainsList,
      };
    }

    return null;
  };

  async function onImportContacts(data: CsvRow[], headers: CsvHeader[]) {
    if (!campaign || isPending) {
      return;
    }

    setCurrentStep(2);
    setErrorMessage(null);

    try {
      const body: AddLeadsToCampaignBody = {
        leadSource: "CSV",
        data,
        headers,
        listName: formik.values.name,
        shouldResumeCampaign,
      };

      const result = await addLeadsToCampaign({
        campaignId: campaign.id,
        ...body,
      });

      toast.success(result.message);
      invalidateAllCampaignQueries(queryClient);
      onSuccess?.(result.newLeadsCount);
      onClose();
      return undefined; // Return undefined to prevent redirect message
    } catch (error) {
      const errorMsg =
        error instanceof AxiosError && error.response?.data.message
          ? error.response?.data.message
          : "Failed to add leads to campaign";

      setErrorMessage(errorMsg);
      throw new Error(errorMsg);
    }
  }

  async function onImportIncludeDomains(data: CsvRow[], headers: CsvHeader[]) {
    setIncludeData({ data, headers });
    setActiveTab("exclude");
    return undefined; // Return undefined to prevent redirect message
  }

  async function onImportExcludeDomains(data: CsvRow[], headers: CsvHeader[]) {
    setExcludeData({ data, headers });
    return undefined; // Return undefined to prevent redirect message
  }

  async function onFinalImport() {
    if (!campaign || isPending || !includeData) {
      return;
    }

    setCurrentStep(2);
    setErrorMessage(null);

    try {
      const body: AddLeadsToCampaignBody = {
        leadSource: "ABM",
        includeData: includeData.data,
        includeHeaders: includeData.headers,
        excludeData: excludeData?.data,
        excludeHeaders: excludeData?.headers,
        listName: formik.values.name,
        shouldResumeCampaign,
      };

      const result = await addLeadsToCampaign({
        campaignId: campaign.id,
        ...body,
      });

      toast.success(result.message);
      invalidateAllCampaignQueries(queryClient);
      onSuccess?.(result.newLeadsCount);
      onClose();
      return undefined; // Return undefined to prevent redirect message
    } catch (error) {
      const errorMsg =
        error instanceof AxiosError && error.response?.data.message
          ? error.response?.data.message
          : "Failed to add domains to campaign";

      setErrorMessage(errorMsg);
      throw new Error(errorMsg);
    }
  }

  async function onValidateContacts(
    data: CsvRow[],
    columns: CsvHeader[],
  ): Promise<ValidationError | null> {
    if (data.length === 0) {
      return {
        type: "empty",
        message: "The CSV file is empty.",
      };
    }

    const hasEmailColumn = columns.find((c) => c.fieldName === "email");
    const hasLinkedInColumn = columns.find(
      (c) => c.fieldName === "linkedin_url",
    );
    const hasFirstNameColumn = columns.find(
      (c) => c.fieldName === "first_name",
    );
    const hasLastNameColumn = columns.find((c) => c.fieldName === "last_name");
    const hasCompanyNameColumn = columns.find(
      (c) => c.fieldName === "company_name",
    );

    const isFreeTier =
      !subscription || subscription.pricing_plan.monthly_price === 0;

    if (isFreeTier) {
      if (
        !hasCompanyNameColumn ||
        !hasLastNameColumn ||
        !hasFirstNameColumn ||
        !hasEmailColumn
      ) {
        return {
          type: "missing_column",
          message:
            "Please ensure the columns company_name, first_name, last_name, and email are selected.",
          missingColumn: [
            !hasCompanyNameColumn ? "company_name" : null,
            !hasFirstNameColumn ? "first_name" : null,
            !hasLastNameColumn ? "last_name" : null,
            !hasEmailColumn ? "email" : null,
          ]
            .filter(Boolean)
            .join(", "),
        };
      }
    }

    if (!hasEmailColumn && !hasLinkedInColumn) {
      return {
        type: "missing_column",
        message:
          "Please select at least one of the following columns: Email or LinkedIn",
        missingColumn: "Email or LinkedIn",
      };
    }

    const duplicateColumn = columns.find(
      (col, index) =>
        col.fieldName !== "skip" &&
        col.fieldName !== "custom" &&
        columns.findIndex((c) => c.fieldName === col.fieldName) !== index,
    );

    if (duplicateColumn !== undefined) {
      return {
        type: "duplicate_column",
        message: `You have selected one of the columns multiple times. Please select only one type of column: ${duplicateColumn.fieldName}`,
        missingColumn: duplicateColumn.fieldName,
      };
    }

    return null;
  }

  async function onValidateIncludeDomains(
    data: CsvRow[],
    columns: CsvHeader[],
  ): Promise<ValidationError | null> {
    if (data.length === 0) {
      return {
        type: "empty",
        message: "The CSV file is empty.",
      };
    }

    const hasDomainColumn = columns.find((c) => c.fieldName === "domain");
    if (!hasDomainColumn) {
      return {
        type: "missing_column",
        message: "Please select the column that contains the domains",
        missingColumn: "Domain",
      };
    }

    const duplicateColumn = columns.find(
      (col, index) =>
        col.fieldName !== "skip" &&
        col.fieldName !== "custom" &&
        columns.findIndex((c) => c.fieldName === col.fieldName) !== index,
    );

    if (duplicateColumn !== undefined) {
      return {
        type: "duplicate_column",
        message: `You have selected one of the columns multiple times. Please select only one type of column: ${duplicateColumn.fieldName}`,
        missingColumn: duplicateColumn.fieldName,
      };
    }

    const domainColumnIndex = columns.findIndex(
      (col) => col.fieldName === "domain",
    );
    if (domainColumnIndex !== -1) {
      const processedData = processData(data, columns);

      if (processedData) {
        const { uniqueData, invalidDomains, duplicateDomains } = processedData;

        setIncludeInvalidDomains(invalidDomains);
        setIncludeDuplicateDomains(duplicateDomains);

        if (invalidDomains.length > 0) {
          if (uniqueData.length === 0) {
            return {
              type: "custom",
              message:
                "All the domains in your file are invalid. Please try again with a different file.",
            };
          }

          return {
            type: "invalid_domains",
            message: getInvalidDomainsMessage(invalidDomains.length),
          };
        }

        if (duplicateDomains.length > 0) {
          return {
            type: "duplicate_domains",
            message: `Your file contains ${duplicateDomains.length} duplicate domains. These will be automatically de-duplicated.`,
          };
        }
      }
    }

    return null;
  }

  async function onValidateExcludeDomains(
    data: CsvRow[],
    columns: CsvHeader[],
  ): Promise<ValidationError | null> {
    if (data.length === 0) {
      return {
        type: "empty",
        message: "The CSV file is empty.",
      };
    }

    const hasDomainColumn = columns.find((c) => c.fieldName === "domain");
    if (!hasDomainColumn) {
      return {
        type: "missing_column",
        message: "Please select the column that contains the domains",
        missingColumn: "Domain",
      };
    }

    const duplicateColumn = columns.find(
      (col, index) =>
        col.fieldName !== "skip" &&
        col.fieldName !== "custom" &&
        columns.findIndex((c) => c.fieldName === col.fieldName) !== index,
    );

    if (duplicateColumn !== undefined) {
      return {
        type: "duplicate_column",
        message: `You have selected one of the columns multiple times. Please select only one type of column: ${duplicateColumn.fieldName}`,
        missingColumn: duplicateColumn.fieldName,
      };
    }

    const domainColumnIndex = columns.findIndex(
      (col) => col.fieldName === "domain",
    );
    if (domainColumnIndex !== -1) {
      const processedData = processData(data, columns);

      if (processedData) {
        const { uniqueData, invalidDomains, duplicateDomains } = processedData;

        setExcludeInvalidDomains(invalidDomains);
        setExcludeDuplicateDomains(duplicateDomains);

        if (invalidDomains.length > 0) {
          if (uniqueData.length === 0) {
            return {
              type: "custom",
              message:
                "All the domains in your file are invalid. Please try again with a different file.",
            };
          }

          return {
            type: "invalid_domains",
            message: getInvalidDomainsMessage(invalidDomains.length),
          };
        }

        if (duplicateDomains.length > 0) {
          return {
            type: "duplicate_domains",
            message: `Your file contains ${duplicateDomains.length} duplicate domains. These will be automatically de-duplicated.`,
          };
        }
      }
    }

    return null;
  }

  const dataProcessor = (data: CsvRow[], headers: CsvHeader[]) => {
    const processedData = processData(data, headers);

    if (processedData) {
      return processedData.uniqueData;
    }

    return data;
  };

  if (currentStep === 2) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              <div className="flex items-center gap-3">
                Add New Leads to Campaign
                <Badge variant="secondary">{campaign.name}</Badge>
                <Badge variant="outline">Step 2/2</Badge>
              </div>
            </DialogTitle>
            <DialogDescription>
              {errorMessage
                ? "Import failed"
                : "Processing your leads and adding them to the campaign..."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 p-6">
            {errorMessage ? (
              <div className="space-y-4">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <div className="-mt-1">{errorMessage}</div>
                </Alert>

                <div className="flex justify-end space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCurrentStep(1);
                      setErrorMessage(null);
                    }}>
                    Try Again
                  </Button>
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <Text>
                  Processing your leads and adding them to the campaign...
                </Text>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isCsvCampaign) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>
              <div className="flex items-center gap-3">
                Add New Leads to Campaign
                <Badge variant="secondary">{campaign.name}</Badge>
              </div>
            </DialogTitle>
            <DialogDescription>
              Upload CSV contacts to add to your campaign
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <div className="-mt-1">
                New leads will be added to your existing campaign and will enter
                the email sequence according to your campaign settings.
              </div>
            </Alert>

            {campaign.status === campaignStatus.Values.Completed && (
              <Alert variant="warning">
                <AlertCircle className="h-4 w-4" />
                <div className="-mt-1 space-y-3">
                  <Text className="text-sm font-medium">
                    This campaign is completed. Adding new leads will require
                    resuming the campaign.
                  </Text>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="resumeCampaign"
                      checked={shouldResumeCampaign}
                      onChange={(e) =>
                        setShouldResumeCampaign(e.target.checked)
                      }
                      className="rounded border-gray-300"
                    />
                    <label htmlFor="resumeCampaign" className="text-sm">
                      Yes, resume this campaign with new leads
                    </label>
                  </div>
                </div>
              </Alert>
            )}

            <EntityImportContainer
              type="contact"
              title="Upload CSV Contacts"
              exampleCsvFileUrl="/leads.csv"
              formik={formik}
              listCreationFormNamePlaceholder="Campaign Leads"
              defaultColumns={contactsDefaultColumns}
              onImport={onImportContacts}
              onValidateData={onValidateContacts}
              allowCustomFields={true}
              renderError={(error) => {
                if (!error) {
                  return null;
                }

                return (
                  <div className="mb-6 flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                    <div className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-red-500">
                      <svg
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="mt-1 text-sm text-zinc-300">
                        {error.message}
                      </p>
                    </div>
                  </div>
                );
              }}
            />

            {errorMessage && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}
          </div>

          <div className="flex flex-shrink-0 justify-end border-t border-zinc-800 p-6">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (isAbmCampaign) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="flex max-h-[90vh] max-w-4xl flex-col overflow-hidden">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle>
              <div className="flex items-center gap-3">
                Add New Leads to Campaign
                <Badge variant="secondary">{campaign.name}</Badge>
              </div>
            </DialogTitle>
            <DialogDescription>
              Upload domain lists for account-based marketing
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <div className="-mt-1">
                New leads will be added to your existing campaign and will enter
                the email sequence according to your campaign settings.
              </div>
            </Alert>

            {campaign.status === campaignStatus.Values.Completed && (
              <Alert variant="warning">
                <AlertCircle className="h-4 w-4" />
                <div className="-mt-1 space-y-3">
                  <Text className="text-sm font-medium">
                    This campaign is completed. Adding new leads will require
                    resuming the campaign.
                  </Text>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="resumeCampaign"
                      checked={shouldResumeCampaign}
                      onChange={(e) =>
                        setShouldResumeCampaign(e.target.checked)
                      }
                      className="rounded border-gray-300"
                    />
                    <label htmlFor="resumeCampaign" className="text-sm">
                      Yes, resume this campaign with new leads
                    </label>
                  </div>
                </div>
              </Alert>
            )}

            <div className="rounded-lg border border-zinc-700">
              <div className="flex border-b border-zinc-700">
                <button
                  onClick={() => setActiveTab("include")}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === "include"
                      ? "border-b-2 border-blue-500 bg-zinc-800 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/50 hover:text-white"
                  }`}>
                  Include List (Required)
                  {includeData && (
                    <Badge
                      variant="secondary"
                      className="ml-2 bg-green-400/20 text-xs text-green-400 hover:bg-green-400/20">
                      ✓ <span className="ml-1.5">Uploaded</span>
                    </Badge>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab("exclude")}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    activeTab === "exclude"
                      ? "border-b-2 border-blue-500 bg-zinc-800 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/50 hover:text-white"
                  }`}>
                  Exclude List (Optional)
                  {excludeData && (
                    <Badge
                      variant="secondary"
                      className="ml-2 bg-green-400/20 text-xs text-green-400 hover:bg-green-400/20">
                      ✓ <span className="ml-1.5">Uploaded</span>
                    </Badge>
                  )}
                </button>
              </div>

              <div className="p-6">
                {activeTab === "include" && (
                  <EntityImportContainer
                    type="domain"
                    title="Upload Include Domains"
                    exampleCsvFileUrl="/domains.csv"
                    formik={formik}
                    listCreationFormNamePlaceholder="Include Domains"
                    defaultColumns={domainDefaultColumns}
                    onImport={onImportIncludeDomains}
                    onValidateData={onValidateIncludeDomains}
                    allowCustomFields={true}
                    dataProcessor={dataProcessor}
                    renderError={(error) => {
                      if (
                        error &&
                        error.type === "missing_column" &&
                        error.missingColumn
                      ) {
                        return (
                          <DomainColumnError
                            missingColumn={error.missingColumn}
                          />
                        );
                      }

                      return (
                        <div className="mb-6 space-y-4">
                          {includeInvalidDomains.length > 0 && (
                            <div className="flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4 pt-3">
                              <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-red-500" />
                              <div>
                                <p className="mt-1 text-sm text-zinc-300">
                                  {includeData
                                    ? getInvalidDomainsMessage(
                                        includeInvalidDomains.length,
                                      )
                                    : "All the domains in your file are invalid. Please try again with a different file."}
                                </p>
                                <DomainListDialog
                                  domains={includeInvalidDomains.map(
                                    (row) => row.domain as string,
                                  )}
                                  buttonText="View invalid domains"
                                  title="Invalid Domains"
                                  description="These domains are invalid and will be automatically removed."
                                  type="invalid"
                                />
                              </div>
                            </div>
                          )}
                          {includeDuplicateDomains.length > 0 && (
                            <div className="flex items-start rounded-lg border border-gray-500/30 bg-gray-500/10 p-4 pt-3">
                              <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-gray-500" />
                              <div>
                                <p className="mt-1 text-sm text-zinc-300">
                                  Your file contains{" "}
                                  {includeDuplicateDomains.length} duplicate
                                  domains. These will be automatically
                                  de-duplicated.
                                </p>

                                <DomainListDialog
                                  domains={includeDuplicateDomains}
                                  buttonText="View duplicate domains"
                                  title="Duplicate Domains"
                                  description="These domains will be automatically de-duplicated."
                                  type="duplicate"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                )}

                {activeTab === "exclude" && (
                  <EntityImportContainer
                    type="domain"
                    title="Upload Exclude Domains"
                    exampleCsvFileUrl="/domains.csv"
                    formik={formik}
                    listCreationFormNamePlaceholder="Exclude Domains"
                    defaultColumns={domainDefaultColumns}
                    onImport={onImportExcludeDomains}
                    onValidateData={onValidateExcludeDomains}
                    allowCustomFields={true}
                    dataProcessor={dataProcessor}
                    renderError={(error) => {
                      if (
                        error &&
                        error.type === "missing_column" &&
                        error.missingColumn
                      ) {
                        return (
                          <DomainColumnError
                            missingColumn={error.missingColumn}
                          />
                        );
                      }

                      return (
                        <div className="mb-6 space-y-4">
                          {excludeInvalidDomains.length > 0 && (
                            <div className="flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4 pt-3">
                              <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-red-500" />
                              <div>
                                <p className="mt-1 text-sm text-zinc-300">
                                  {excludeData
                                    ? getInvalidDomainsMessage(
                                        excludeInvalidDomains.length,
                                      )
                                    : "All the domains in your file are invalid. Please try again with a different file."}
                                </p>
                                <DomainListDialog
                                  domains={excludeInvalidDomains.map(
                                    (row) => row.domain as string,
                                  )}
                                  buttonText="View invalid domains"
                                  title="Invalid Domains"
                                  description="These domains are invalid and will be automatically removed."
                                  type="invalid"
                                />
                              </div>
                            </div>
                          )}
                          {excludeDuplicateDomains.length > 0 && (
                            <div className="flex items-start rounded-lg border border-gray-500/30 bg-gray-500/10 p-4 pt-3">
                              <AlertCircle className="mr-3 mt-1.5 h-5 w-5 flex-shrink-0 text-gray-500" />
                              <div>
                                <p className="mt-1 text-sm text-zinc-300">
                                  Your file contains{" "}
                                  {excludeDuplicateDomains.length} duplicate
                                  domains. These will be automatically
                                  de-duplicated.
                                </p>

                                <DomainListDialog
                                  domains={excludeDuplicateDomains}
                                  buttonText="View duplicate domains"
                                  title="Duplicate Domains"
                                  description="These domains will be automatically de-duplicated."
                                  type="duplicate"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                )}
              </div>
            </div>

            {errorMessage && (
              <p className="text-sm text-red-600">{errorMessage}</p>
            )}
          </div>

          <div className="flex flex-shrink-0 justify-between border-t border-zinc-800 p-6">
            <div className="flex items-center space-x-4">
              {includeData && (
                <div className="flex items-center space-x-2">
                  <Badge
                    variant="secondary"
                    className="bg-green-400/20 text-green-400 hover:bg-green-400/20">
                    Include: {includeData.data.length} domains
                  </Badge>
                </div>
              )}
              {excludeData && (
                <div className="flex items-center space-x-2">
                  <Badge
                    variant="secondary"
                    className="bg-orange-400/20 text-orange-400 hover:bg-orange-400/20">
                    Exclude: {excludeData.data.length} domains
                  </Badge>
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button
                onClick={onFinalImport}
                disabled={!includeData || isPending}
                className="bg-blue-600 text-white hover:bg-blue-700">
                {isPending ? "Importing..." : "Import to Campaign"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-3">
              Add New Leads to Campaign
              <Badge variant="secondary">{campaign.name}</Badge>
            </div>
          </DialogTitle>
          <DialogDescription>
            This campaign type does not support adding new leads
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 p-6">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <div className="-mt-1">
              Campaign type "{campaign.type}" does not support adding new leads.
            </div>
          </Alert>

          <div className="flex justify-end">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const DomainColumnError = ({ missingColumn }: { missingColumn: string }) => {
  return (
    <div className="mb-6 flex items-start rounded-lg border border-red-500/30 bg-red-500/10 p-4">
      <AlertCircle className="mr-3 mt-0.5 h-5 w-5 flex-shrink-0 text-red-500" />
      <div>
        <p className="font-medium text-white">
          {missingColumn} Column Required
        </p>
        <p className="mt-1 text-sm text-zinc-300">
          Your CSV file doesn't contain a {missingColumn} column or it hasn't
          been mapped. The {missingColumn} field is required for domain imports.
        </p>
        <p className="mt-2 text-sm text-zinc-300">Please either:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-zinc-300">
          <li>Map one of your columns to the Domain field</li>
          <li>Upload a different CSV file that includes domain data</li>
        </ul>
      </div>
    </div>
  );
};
