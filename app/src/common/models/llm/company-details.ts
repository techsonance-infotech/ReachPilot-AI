import { z } from "zod";

export const generateCompanyDetailsFromLLM = z.object({
    company_description: z.string().nullable(),
    offerings: z.string(),
    competitive_advantage: z.string(),
    competitors: z
        .array(z.string())
        .nullable()
        .describe("The competitors of the company"),
    buyers: z
        .array(z.string())
        .nullable()
        .describe("The product buyers of the company"),
    users: z.array(z.string()).nullable().describe("The users in the company"),
    industries: z
        .array(z.string())
        .nullable()
        .describe("The industries company work in."),
    linkedin_url: z.string().nullable(),
    twitter_url: z.string().nullable(),
});
export type CompanyDetailsFromLLM = z.infer<
    typeof generateCompanyDetailsFromLLM
>;
