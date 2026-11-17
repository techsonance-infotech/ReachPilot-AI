import { z } from "zod";

export const companyDetailsRow = z.object({
    id: z.string(),
    company_name: z.string(),
    company_overview: z
        .string()
        .nullable()
        .describe(
            "The raw input of company information used to generate the rest of the company profile",
        ),
    workspace_id: z.string(),
    company_website: z.string(),
    use_in_campaigns: z.boolean().nullable(),
    company_description: z.string().nullable(),
    offerings: z.string().nullable(),
    competitive_advantage: z.string().nullable(),
    competitors: z
        .array(z.string())
        .describe("The competitors of the company")
        .nullable(),
    buyers: z
        .array(z.string())
        .describe("The product buyers of the company")
        .nullable(),
    users: z.array(z.string()).describe("The users in the company").nullable(),
    industries: z
        .array(z.string())
        .describe("The industries company work in.")
        .nullable(),
    linkedin_url: z.union([z.string().url(), z.literal("")]).nullable(),
    twitter_url: z.union([z.string().url(), z.literal("")]).nullable(),
    created_at: z.string(),
    company_address: z.string(),
});

export const companyDetailsInsert = companyDetailsRow.partial({
    company_overview: true,
    use_in_campaigns: true,
    offerings: true,
    competitive_advantage: true,
    competitors: true,
    buyers: true,
    users: true,
    industries: true,
    linkedin_url: true,
    twitter_url: true,
    id: true,
    created_at: true,
});

export const companyDetailUpdate = companyDetailsRow.partial();

export type CompanyDetailRow = z.infer<typeof companyDetailsRow>;
export type CompanyDetailInsert = z.infer<typeof companyDetailsInsert>;
export type CompanyDetailUpdate = z.infer<typeof companyDetailUpdate>;
