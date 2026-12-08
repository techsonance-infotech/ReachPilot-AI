import { companyDetailsRow, companyDetailsInsert } from "@reachpilot-ai/db";
import { z } from "zod";

export const generateCompanyDetailsBody = z.object({
    company_name: z.string(),
    company_website: z.string().nullish(),
    company_overview: z.string().nullish(),
});
export type GenerateCompanyDetailsBody = z.infer<
    typeof generateCompanyDetailsBody
>;

export const companyDetailsLLMResponse = companyDetailsRow.required();
export type CompanyDetailsLLMResponse = z.infer<
    typeof companyDetailsLLMResponse
>;

export const createCompanyDetailsBody = companyDetailsRow.partial({
    use_in_campaigns: true,
    offerings: true,
    company_overview: true,
    competitive_advantage: true,
    competitors: true,
    buyers: true,
    users: true,
    industries: true,
    linkedin_url: true,
    twitter_url: true,
    id: true,
    created_at: true,
    workspace_id: true,
});

export type CreateCompanyDetailsBody = z.infer<typeof createCompanyDetailsBody>;

export const companyDetailsUpdateBody = companyDetailsInsert.partial({
    workspace_id: true,
});
export type CompanyDetailsUpdateBody = z.infer<typeof companyDetailsUpdateBody>;
