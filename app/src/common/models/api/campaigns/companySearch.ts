import { z } from "zod";

export const similarCompanySchema = z.object({
    name: z.string().describe("The company name"),
    website_url: z
        .string()
        .describe("The company website URL (must be a valid URL)"),
    linkedin_url: z.string().describe("The company LinkedIn URL (optional)"),
    description: z
        .string()
        .describe("A brief one-line description (10-15 words max)"),
    matching_criteria: z
        .array(z.string())
        .describe(
            "Array containing 2-3 short reasons why this company matches",
        ),
    primary_industry: z.string().describe("One-word industry name"),
    match_percentage: z
        .number()
        .describe(
            "A number between 1-100 representing how well this company matches",
        ),
});

export type SimilarCompany = z.infer<typeof similarCompanySchema>;
