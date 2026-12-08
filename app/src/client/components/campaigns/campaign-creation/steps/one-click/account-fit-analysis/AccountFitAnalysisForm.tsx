"use client";

import { Form, FormikProps, FormikProvider } from "formik";
import { z } from "zod";
import { companySizes } from "@reachpilot-ai/db";
import { MultiSelect } from "@/client/components/forms/components/MultiSelect";
import { IntentSignalsCard } from "./IntentSignalsCard";
import { Button } from "@/client/components/ui/button";
import { Search } from "lucide-react";
import { RevenueRangeSlider } from "./RevenueRangeSlider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Label } from "@/client/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { Textarea } from "@/client/components/ui/textarea";
import { Info } from "lucide-react";

export const formSchema = z.object({
  lookAlikeCompanies: z
    .array(z.string())
    .min(1, "Please enter at least one company"),
  companiesToAnalyze: z
    .number()
    .min(1)
    .default(50)
    .describe("Number of companies to analyze during the campaign"),
  company_profile: z.object({
    locations: z.array(z.string()),
    industries: z.array(z.string()),
    sizes: z.array(companySizes),
    revenueRange: z.object({
      min: z.number(),
      max: z.number(),
    }),
    per_page: z.number().default(10),
  }),
  signals: z.array(z.string()),
});

export type AccountFitAnalysisFormSchema = z.infer<typeof formSchema>;

export type AccountFitAnalysisFormProps = {
  formik: FormikProps<AccountFitAnalysisFormSchema>;
  isReadOnly?: boolean;
};

export function AccountFitAnalysisForm({
  formik,
  isReadOnly,
}: AccountFitAnalysisFormProps) {
  return (
    <FormikProvider value={formik}>
      <Form className="space-y-8">
        <div className="relative isolate rounded-[16px] border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
          <h2 className="mb-6 text-lg font-medium">Company Profile</h2>
          <div className="mb-6">
            <div className="flex items-center gap-1">
              <Label
                htmlFor="lookAlikeCompanies"
                className="text-sm font-medium">
                Example Companies
              </Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-zinc-500" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-md">
                    Enter domain names of companies you want to find similar
                    ones to. Example: salesforce.com, hubspot.com, marketo.com
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Textarea
              id="lookAlikeCompanies"
              placeholder="domain1.com
domain2.com
domain3.com"
              className="mt-2 min-h-[100px]"
              value={formik.values.lookAlikeCompanies.join("\n")}
              onChange={(e) => {
                const companies = e.target.value
                  .split("\n")
                  .map((line) => line.trim())
                  .filter((line) => line.length > 0);
                formik.setFieldValue("lookAlikeCompanies", companies);
              }}
              disabled={isReadOnly}
            />
            {formik.touched.lookAlikeCompanies &&
              formik.errors.lookAlikeCompanies && (
                <div className="mt-1 text-xs text-red-500">
                  {formik.errors.lookAlikeCompanies as string}
                </div>
              )}
          </div>

          <div className="mb-6">
            <div className="flex items-center gap-1">
              <Label
                htmlFor="companiesToAnalyze"
                className="text-sm font-medium">
                Target Companies for Campaign{" "}
                <span className="text-red-500">*</span>
              </Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-zinc-500" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-md">
                    Sets how many matching companies to find and target leads
                    from during the campaign. Preview only shows a sample.
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="companiesToAnalyze"
                type="number"
                min="1"
                max="1000"
                className="mt-2 flex w-32 rounded-md border bg-transparent px-3 py-2"
                value={formik.values.companiesToAnalyze}
                onChange={(e) => {
                  const value = parseInt(e.target.value);
                  formik.setFieldValue(
                    "companiesToAnalyze",
                    isNaN(value) ? 50 : value,
                  );
                }}
                disabled={isReadOnly}
              />
              <div className="mt-2 text-sm text-zinc-400">
                companies to target
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <MultiSelect
              name="company_profile.locations"
              label="Locations"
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
            />
            <MultiSelect
              name="company_profile.sizes"
              label="Company Size"
              options={companySizes.options.map((size) => ({
                value: size,
                label: size,
              }))}
              disabled={isReadOnly}
            />
            <RevenueRangeSlider
              name="company_profile.revenueRange"
              label="Revenue"
              disabled={isReadOnly}
            />
            <MultiSelect
              name="company_profile.industries"
              label="Industry"
              modifiable
              deletable
              options={[
                { value: "saas", label: "SaaS" },
                { value: "fintech", label: "Fintech" },
                { value: "healthcare", label: "Healthcare" },
                { value: "manufacturing", label: "Manufacturing" },
                { value: "retail", label: "Retail" },
                { value: "ecommerce", label: "E-commerce" },
                { value: "education", label: "Education" },
                { value: "real_estate", label: "Real Estate" },
              ]}
              allowCustomOptions
              disabled={isReadOnly}
              isAllUnique
            />
          </div>
        </div>

        <div className="relative isolate w-full rounded-lg border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
          <IntentSignalsCard />
        </div>
        <div className="relative isolate w-full rounded-lg border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
          <Label className="text-sm font-medium text-zinc-400">
            Companies to display in preview
          </Label>
          <Select
            name={"company_profile.per_page"}
            onValueChange={(value) => {
              formik.setFieldValue("company_profile.per_page", Number(value));
            }}
            defaultValue={formik.values.company_profile.per_page?.toString()}>
            <SelectTrigger className="mt-2 h-11 bg-transparent">
              <SelectValue placeholder="Select a company domains list" />
            </SelectTrigger>
            <SelectContent>
              {[
                { value: 10, label: "10" },
                { value: 20, label: "20" },
                { value: 50, label: "50" },
                { value: 100, label: "100" },
              ].map((list) => (
                <SelectItem key={list.value} value={`${list.value}`}>
                  {list.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div>
                <Button
                  className="flex w-full items-center gap-2"
                  size="xl"
                  type="submit"
                  icon={<Search className="h-5 w-5" />}
                  disabled={
                    isReadOnly ||
                    !formik.values?.signals?.length ||
                    !formik.values?.lookAlikeCompanies?.length
                  }
                  isLoading={formik.isSubmitting}>
                  Find Matching Accounts
                </Button>
              </div>
            </TooltipTrigger>
            {!isReadOnly &&
              (!formik.values?.signals?.length ||
                !formik.values?.lookAlikeCompanies?.length) && (
                <TooltipContent className="bg-popover text-popover-foreground p-4 text-sm">
                  {!formik.values?.signals?.length
                    ? "Please add at least one intent signal to find matching accounts"
                    : "Please enter at least one example company"}
                </TooltipContent>
              )}
          </Tooltip>
        </TooltipProvider>

        <button type="submit" className="hidden">
          Submit
        </button>
      </Form>
    </FormikProvider>
  );
}
