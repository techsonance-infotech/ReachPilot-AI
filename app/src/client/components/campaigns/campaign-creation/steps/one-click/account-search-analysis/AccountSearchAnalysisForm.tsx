"use client";

import { MultiSelect } from "@/client/components/forms/components/MultiSelect";
import { companySizes } from "@instasdr/db";
import { Form, FormikProps, FormikProvider } from "formik";
import { z } from "zod";
import { Button } from "@/client/components/ui/button";
import { Info, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Label } from "@/client/components/ui/label";
import { Textarea } from "@/client/components/ui/textarea";
import INTooltip from "@/client/components/common/INTooltip";
import React, { useEffect, useCallback, useState } from "react";
// Import the callback setter from the step component
import { setGlobalExcludeCallback } from "./AccountSearchAnalysisStep";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/client/components/ui/alert-dialog";
import { AlertCircle } from "lucide-react";

export const formSchema = z.object({
  lookAlikeCompanies: z
    .array(z.string())
    .min(1, "Please enter at least one company"),
  // Raw input fields for better UX with comma-separated values
  rawLookAlikeCompanies: z.string().optional(),
  rawCompaniesToAvoid: z.string().optional(),
  // Number of companies to analyze during campaign (not preview)
  companiesToAnalyze: z.number().min(1).default(50),
  company_profile: z.object({
    locations: z.array(z.string()).optional(),
    industries: z.array(z.string()).optional(),
    sizes: z.array(companySizes).optional(),
    revenueRange: z
      .object({
        min: z.number(),
        max: z.number(),
      })
      .optional(),
    per_page: z.number().default(10),
    // Technologies field is used to store both technologies and domains to exclude
    // Domains to exclude are stored with the prefix 'exclude:'
    technologies: z.array(z.string()).optional(),
    employee_count: z
      .object({
        min: z.number(),
        max: z.number(),
      })
      .optional(),
  }),
  // signals field is no longer used but included for backward compatibility
  signals: z.array(z.string()).default([]),
  // Optional instructions for the AI prompt
  promptInstructions: z
    .object({
      avoidSourceCompanies: z.boolean().optional(),
      avoidExcludedCompanies: z.boolean().optional(),
      sourceCompanies: z.array(z.string()).optional(),
      excludedCompanies: z.array(z.string()).optional(),
      instructionText: z.string().optional(),
    })
    .optional(),
});

export type AccountSearchAnalysisFormSchema = z.infer<typeof formSchema>;

export type AccountFitAnalysisFormProps = {
  formik: FormikProps<AccountSearchAnalysisFormSchema>;
  isReadOnly?: boolean;
};

export function AccountSearchAnalysisForm({
  formik,
  isReadOnly,
}: AccountFitAnalysisFormProps) {
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [validationMessage, setValidationMessage] = useState("");

  // Domain validation function
  const validateDomainFormat = useCallback(
    (domains: string, fieldName: string): boolean => {
      if (!domains.trim()) {
        return true; // Empty is valid for optional fields
      }

      const trimmedDomains = domains.trim();

      // Check for wrong separators (semicolon, pipe, etc.)
      const wrongSeparators = [";", "|", ":", "/", "\\"];
      const foundWrongSeparator = wrongSeparators.find((sep) =>
        trimmedDomains.includes(sep),
      );

      if (foundWrongSeparator) {
        setValidationMessage(
          `Invalid separator found in "${fieldName}" field.\n\n` +
            `Found "${foundWrongSeparator}" but domains must be separated by commas.\n\n` +
            `Correct format: domain1.com, domain2.com\n` +
            `Your input: ${trimmedDomains}`,
        );
        setShowValidationDialog(true);
        return false;
      }

      // Check if there are multiple domains that might be incorrectly formatted
      // Only check for obvious cases of multiple domains without commas
      if (!trimmedDomains.includes(",")) {
        // Check for space-separated domains (e.g., "domain1.com domain2.com")
        if (/\S+\.\w+\s+\S+\.\w+/.test(trimmedDomains)) {
          setValidationMessage(
            `Multiple domains detected but no commas found in "${fieldName}" field.\n\n` +
              `It looks like you have multiple domains that aren't separated by commas.\n\n` +
              `Correct format: domain1.com, domain2.com\n` +
              `Your input: ${trimmedDomains}`,
          );
          setShowValidationDialog(true);
          return false;
        }

        // Check for concatenated domains (e.g., "domain1.comdomain2.com")
        // This regex looks for pattern: word.extension followed immediately by word.extension
        if (/\w+\.\w+[a-zA-Z0-9]+\.\w+/.test(trimmedDomains)) {
          setValidationMessage(
            `Multiple domains detected but no commas found in "${fieldName}" field.\n\n` +
              `It looks like you have multiple domains that aren't separated by commas.\n\n` +
              `Correct format: domain1.com, domain2.com\n` +
              `Your input: ${trimmedDomains}`,
          );
          setShowValidationDialog(true);
          return false;
        }
      }

      // Split by comma and check each domain
      const domainList = trimmedDomains.split(",");
      const invalidDomains: string[] = [];

      for (const domain of domainList) {
        const trimmedDomain = domain.trim();

        // Skip empty entries (e.g., trailing commas)
        if (!trimmedDomain) {
          continue;
        }

        // Basic domain validation: should contain at least one dot and no spaces
        if (!trimmedDomain.includes(".") || trimmedDomain.includes(" ")) {
          invalidDomains.push(trimmedDomain);
        }
      }

      if (invalidDomains.length > 0) {
        const invalidDomainsText = invalidDomains
          .map((d) => `"${d}"`)
          .join(", ");
        setValidationMessage(
          `Invalid domain format in "${fieldName}" field.\n\n` +
            `Invalid domains: ${invalidDomainsText}\n\n` +
            `Please ensure domains:\n` +
            `• Are properly formatted (e.g., domain1.com, domain2.com)\n` +
            `• Contain at least one dot\n` +
            `• Have no spaces\n` +
            `• Are separated by commas only`,
        );
        setShowValidationDialog(true);
        return false;
      }

      return true;
    },
    [],
  );

  // Helper functions to handle domains to exclude - wrapped in useCallback
  const getDomainsToExclude = useCallback(() => {
    const technologies = formik.values.company_profile.technologies || [];
    return technologies
      .filter((tech) => tech.startsWith("exclude:"))
      .map((tech) => tech.replace("exclude:", ""));
  }, [formik.values.company_profile.technologies]);

  const setDomainsToExclude = useCallback(
    (domains: string[]) => {
      const technologies = formik.values.company_profile.technologies || [];

      // Remove any existing domains to exclude
      const filteredTechnologies = technologies.filter(
        (tech) => !tech.startsWith("exclude:"),
      );

      // Add the new domains to exclude
      const newTechnologies = [
        ...filteredTechnologies,
        ...domains.map((domain) => `exclude:${domain}`),
      ];

      formik.setFieldValue("company_profile.technologies", newTechnologies);
    },
    [formik],
  );

  // Register a callback function to handle domain exclusion from the CompanyCard component
  useEffect(() => {
    // Create a callback function that updates both the visual input and formik state
    const handleExcludeDomain = (domain: string) => {
      // Get current value from formik
      const currentValue = formik.values.rawCompaniesToAvoid || "";

      // Update the formik value with the new domain
      const newValue = currentValue.trim()
        ? `${currentValue.trim()}, ${domain}`
        : domain;
      formik.setFieldValue("rawCompaniesToAvoid", newValue);

      // Also update the excluded domains in the technologies array
      const currentDomains = getDomainsToExclude();
      if (!currentDomains.includes(domain)) {
        setDomainsToExclude([...currentDomains, domain]);
      }
    };

    // Register the callback with the global handler
    setGlobalExcludeCallback(handleExcludeDomain);

    // Cleanup function
    return () => setGlobalExcludeCallback(() => {});
  }, [formik, getDomainsToExclude, setDomainsToExclude]);

  // Initialize rawCompaniesToAvoid if it's empty
  React.useEffect(() => {
    if (
      !formik.values.rawCompaniesToAvoid &&
      getDomainsToExclude().length > 0
    ) {
      formik.setFieldValue(
        "rawCompaniesToAvoid",
        getDomainsToExclude().join(", "),
      );
    }
  }, [formik, formik.values.rawCompaniesToAvoid, getDomainsToExclude]);

  return (
    <FormikProvider value={formik}>
      <div className="flex h-full max-h-[calc(100vh-250px)] w-full flex-col">
        {/* Scrollable form content */}
        <div className="flex-1 overflow-y-auto pr-2">
          <Form
            className="space-y-5"
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                e.target instanceof HTMLElement &&
                e.target.tagName !== "TEXTAREA"
              ) {
                e.preventDefault();
              }
            }}>
            <div className="relative isolate rounded-lg border border-emerald-800/20 bg-gradient-to-br from-zinc-900/95 via-zinc-800/80 to-zinc-900/90 p-5 shadow-lg shadow-black/30 backdrop-blur-[10px]">
              <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-emerald-950/5 to-emerald-900/5 opacity-70"></div>

              <div className="relative mb-4">
                <div className="mb-1.5 flex items-center gap-1">
                  <Label
                    htmlFor="lookAlikeCompanies"
                    className="text-sm font-medium text-white">
                    Find companies similar to these{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <INTooltip content="Enter domain names to find similar companies. Example: salesforce.com, hubspot.com">
                    <Info className="h-3.5 w-3.5 text-emerald-400/70" />
                  </INTooltip>
                </div>
                <div className="mb-2 text-xs text-zinc-400">
                  Enter the domain names of the companies like domain1.com,
                  domain2.com, etc
                </div>
                <Textarea
                  id="lookAlikeCompanies"
                  placeholder="domain1.com,domain2.com"
                  className="mt-1 min-h-[80px] w-full resize-none rounded-md border border-zinc-700/50 bg-zinc-800/90 px-4 py-2 text-sm shadow-inner shadow-black/20 outline-none transition-all placeholder:text-zinc-500 focus:border-emerald-700/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-emerald-800/30 disabled:cursor-not-allowed disabled:opacity-50"
                  value={
                    formik.values.rawLookAlikeCompanies ||
                    formik.values.lookAlikeCompanies.join(", ")
                  }
                  onChange={(e) => {
                    // Store the raw value for better UX with commas
                    const rawValue = e.target.value;
                    formik.setFieldValue("rawLookAlikeCompanies", rawValue);

                    // Also update the actual array immediately
                    const companies = rawValue
                      .split(",")
                      .map((company) => company.trim())
                      .filter((company) => company.length > 0);

                    formik.setFieldValue("lookAlikeCompanies", companies);
                  }}
                  disabled={isReadOnly}
                />
                {formik.touched.lookAlikeCompanies &&
                  formik.errors.lookAlikeCompanies && (
                    <div className="mt-1.5 text-xs text-red-400">
                      {formik.errors.lookAlikeCompanies as string}
                    </div>
                  )}
              </div>

              <div className="relative mb-4">
                <div className="mb-1.5 flex items-start gap-1">
                  <Label
                    htmlFor="companiesToAvoid"
                    className="text-sm font-medium text-white">
                    Avoid companies similar to these domains{" "}
                    <span className="text-zinc-400">(Optional)</span>
                  </Label>
                  <INTooltip content="Domains that will be excluded from search results">
                    <Info className="mt-1 h-3.5 w-3.5 text-emerald-400/70" />
                  </INTooltip>
                </div>
                <div className="mb-2 text-xs text-zinc-400">
                  Enter the domain names of the companies like domain1.com,
                  domain2.com, etc
                </div>
                <Textarea
                  id="companiesToAvoid"
                  placeholder="excludedomain1.com,excludedomain2.com"
                  className="mt-1 min-h-[80px] w-full resize-none rounded-md border border-zinc-700/50 bg-zinc-800/90 px-4 py-2 text-sm shadow-inner shadow-black/20 outline-none transition-all placeholder:text-zinc-500 focus:border-emerald-700/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-emerald-800/30 disabled:cursor-not-allowed disabled:opacity-50"
                  value={
                    formik.values.rawCompaniesToAvoid ||
                    getDomainsToExclude().join(", ")
                  }
                  onChange={(e) => {
                    // Store the raw value for better UX with commas
                    const rawValue = e.target.value;
                    formik.setFieldValue("rawCompaniesToAvoid", rawValue);

                    // Also update the excluded domains immediately
                    const domains = rawValue
                      .split(",")
                      .map((domain) => domain.trim())
                      .filter((domain) => domain.length > 0);

                    setDomainsToExclude(domains);
                  }}
                  // Handle the change when the form is submitted
                  onBlur={() => {
                    const currentValue =
                      formik.values.rawCompaniesToAvoid || "";
                    const domains = currentValue
                      .split(",")
                      .map((domain) => domain.trim())
                      .filter((domain) => domain.length > 0);

                    setDomainsToExclude(domains);
                  }}
                  disabled={isReadOnly}
                />
              </div>

              <div className="mt-5 border-t border-zinc-700/40 pt-4">
                <h2 className="mb-2 text-sm font-medium text-white">
                  Filters (Optional)
                </h2>
                <p className="mb-3 text-xs text-zinc-400">
                  Add filters to refine your search results.
                </p>

                <div className="space-y-4">
                  <div>
                    <Label
                      htmlFor="company_profile.locations"
                      className="mb-1 block text-xs font-medium">
                      Locations
                    </Label>
                    <MultiSelect
                      name="company_profile.locations"
                      label=""
                      modifiable
                      deletable
                      options={[
                        { value: "United States", label: "United States" },
                        { value: "United Kingdom", label: "United Kingdom" },
                        { value: "Canada", label: "Canada" },
                        { value: "Australia", label: "Australia" },
                      ]}
                      allowCustomOptions
                      disabled={isReadOnly}
                      isAllUnique
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="company_profile.industries"
                      className="mb-1 block text-xs font-medium">
                      Industries
                    </Label>
                    <MultiSelect
                      name="company_profile.industries"
                      label=""
                      modifiable
                      deletable
                      options={[
                        { value: "saas", label: "SaaS" },
                        { value: "fintech", label: "Fintech" },
                        { value: "healthcare", label: "Healthcare" },
                        { value: "manufacturing", label: "Manufacturing" },
                        { value: "retail", label: "Retail" },
                      ]}
                      allowCustomOptions
                      disabled={isReadOnly}
                      isAllUnique
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="company_profile.sizes"
                      className="mb-1 block text-xs font-medium">
                      Company Size
                    </Label>
                    <MultiSelect
                      name="company_profile.sizes"
                      label=""
                      options={companySizes.options.map((size) => ({
                        value: size,
                        label: size,
                      }))}
                      disabled={isReadOnly}
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="company_profile.technologies"
                      className="mb-1 block text-xs font-medium">
                      Technologies
                    </Label>
                    <MultiSelect
                      name="company_profile.technologies"
                      label=""
                      modifiable
                      deletable
                      options={[
                        { value: "react", label: "React" },
                        { value: "angular", label: "Angular" },
                        { value: "aws", label: "AWS" },
                        { value: "azure", label: "Azure" },
                      ]}
                      allowCustomOptions
                      disabled={isReadOnly}
                      isAllUnique
                      className="text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="relative isolate w-full rounded-lg border border-emerald-800/20 bg-gradient-to-br from-zinc-900/95 via-zinc-800/80 to-zinc-900/90 p-5 shadow-lg shadow-black/30 backdrop-blur-[10px]">
              <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-emerald-950/5 to-emerald-900/5 opacity-70"></div>

              <div className="relative mb-1.5 flex items-center gap-1">
                <Label className="text-sm font-medium text-white">
                  Number of results during preview
                </Label>
                <INTooltip content="Number of preview results to display">
                  <Info className="h-3.5 w-3.5 text-emerald-400/70" />
                </INTooltip>
              </div>
              <Select
                name={"company_profile.per_page"}
                onValueChange={(value) => {
                  const numValue = Number(value);
                  formik.setFieldValue("company_profile.per_page", numValue);
                  // Also update companiesToAnalyze to match the number of companies
                  formik.setFieldValue("companiesToAnalyze", numValue);
                }}
                defaultValue={formik.values.company_profile.per_page?.toString()}>
                <SelectTrigger className="mt-1 h-9 border-zinc-700/50 bg-zinc-800/90 text-sm focus:border-emerald-700/50 focus:ring-emerald-800/30">
                  <SelectValue placeholder="Results to display" />
                </SelectTrigger>
                <SelectContent>
                  {[
                    { value: 10, label: "10 companies" },
                    { value: 20, label: "20 companies" },
                    { value: 50, label: "50 companies" },
                    { value: 100, label: "100 companies" },
                  ].map((list) => (
                    <SelectItem
                      key={list.value}
                      value={`${list.value}`}
                      className="text-sm">
                      {list.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <button type="submit" className="hidden">
              Submit
            </button>
          </Form>
        </div>

        {/* Fixed button at the bottom */}
        <div className="mt-4 flex-shrink-0 border-t border-zinc-700/20 pt-4">
          <Button
            className="flex w-full items-center gap-2 bg-emerald-700 text-white hover:bg-emerald-600"
            size="sm"
            type="button"
            icon={<Search className="h-4 w-4" />}
            disabled={isReadOnly}
            isLoading={formik.isSubmitting}
            onClick={() => {
              // Validate domain formats before submission
              const lookAlikeDomainsValue =
                formik.values.rawLookAlikeCompanies ||
                formik.values.lookAlikeCompanies.join(", ");
              const avoidDomainsValue =
                formik.values.rawCompaniesToAvoid ||
                getDomainsToExclude().join(", ");

              const isLookAlikeValid = validateDomainFormat(
                lookAlikeDomainsValue,
                "Find companies similar to these",
              );
              const isAvoidValid = validateDomainFormat(
                avoidDomainsValue,
                "Avoid companies similar to these domains",
              );

              // Only proceed with form submission if both validations pass
              if (isLookAlikeValid && isAvoidValid) {
                formik.handleSubmit();
              }
            }}>
            Find Similar Companies
          </Button>
        </div>
      </div>

      {/* Domain Validation Dialog */}
      <AlertDialog
        open={showValidationDialog}
        onOpenChange={setShowValidationDialog}>
        <AlertDialogContent className="border border-zinc-800 bg-zinc-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center text-red-500">
              <AlertCircle className="mr-2 h-5 w-5" />
              Invalid Domain Format
            </AlertDialogTitle>
            <AlertDialogDescription className="whitespace-pre-line text-zinc-300">
              {validationMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => setShowValidationDialog(false)}
              className="bg-emerald-700 hover:bg-emerald-600">
              Fix Domains
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </FormikProvider>
  );
}
