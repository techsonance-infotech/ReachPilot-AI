import { z } from "zod";
import { companySizes, genericStatus } from "./enums";

export const campaignCompanyProduct = z
    .object({
        name: z.string().describe("The name of the product"),
        description: z
            .string()
            .describe(
                "A brief description of the product, no more than 100 words long.",
            ),
    })
    .describe("A list of the products sold by the company");
export type CampaignCompanyProduct = z.infer<typeof campaignCompanyProduct>;

export const fitScoringFilters = z
    .object({
        company: z
            .object({
                include: z
                    .object({
                        prompt: z.string(),
                        useInEmails: z.boolean(),
                    })
                    .nullable(),
                exclude: z
                    .object({
                        prompt: z.string(),
                    })
                    .nullable(),
            })
            .nullable(),
    })
    .nullable();

export const companyFitScore = z.object({
    status: genericStatus,
    data: z
        .object({
            score: z.number().describe("Float between 0 and 1"),
            reason: z.string(),
            references: z
                .array(z.string())
                .describe(
                    "An array of references (URLs) that was used to back up the score",
                ),
        })
        .nullable(),
});
export type CompanyFitScore = z.infer<typeof companyFitScore>;

export const person = z.object({
    id: z.string().nullish(),
    first_name: z.string().nullish(),
    last_name: z.string().nullish(),
    name: z.string().nullish(),
    linkedin_url: z.string().nullish(),
    title: z.string().nullish(),
    photo_url: z.string().nullish(),
    email: z.string().nullish(),
    state: z.string().nullish(),
    city: z.string().nullish(),
    country: z.string().nullish(),
    departments: z.array(z.string()).nullish(),
    subdepartments: z.array(z.string()).nullish(),
    functions: z.array(z.string()).nullish(),
    headline: z.string().nullish(),
    organization: z
        .object({
            id: z.string().nullish(),
            name: z.string().nullish(),
            website_url: z.string().nullish(),
            market_cap: z.string().nullish(),
        })
        .nullish(),
    seniority: z.string().nullish(),
    employment_history: z
        .array(
            z.object({
                organization_name: z.string().nullish(),
                title: z.string().nullish(),
            }),
        )
        .nullish(),
    company_fit_score: companyFitScore.optional(),
});

export type Person = z.infer<typeof person>;

export const buyerPersona = z.object({
    id: z.string().optional().describe("The unique ID for this persona"),
    title: z.string().describe("The job title of the persona"),
    name: z.string().describe("The name of the persona"),
    company_name: z
        .string()
        .describe("The example company name of the persona"),
    leads: z
        .object({
            pagination: z
                .object({
                    page: z.number().describe("The current page number"),
                    per_page: z
                        .number()
                        .describe("The number of items per page"),
                    total_entries: z
                        .number()
                        .describe("The total number of items"),
                    total_pages: z
                        .number()
                        .describe("The total number of pages"),
                })
                .describe("Pagination information"),
            people: z.array(person).describe("A list of people"),
        })
        .describe("A list of leads for the persona"),
    selected: z
        .boolean()
        .optional()
        .describe(
            "Whether the persona is chosen to use for generating campaign emails",
        ),
    isLeadCountAccurate: z.boolean(),
    isUserAdded: z
        .boolean()
        .default(false)
        .describe("Whether this persona was manually added by a user"),
});
export type BuyerPersona = z.infer<typeof buyerPersona>;

export const campaignCompanyRow = z.object({
    id: z.string().describe("The unique ID of the company"),
    campaign_id: z.string(),
    workspace_id: z.string(),
    buyer_personas: z
        .array(buyerPersona)
        .describe("A list of buyer personas for the company"),
    company_name: z.string().describe("The name of the company"),
    company_overview: z
        .string()
        .nullable()
        .describe(
            "The raw input of company information used to generate the rest of the company profile",
        ),
    company_sizes: z
        .array(companySizes)
        .nullable()
        .describe(
            "The number of employees at companies that this company sells to",
        ),
    locations: z
        .array(z.string())
        .nullable()
        .describe("The locations that the company sells to"),
    organization_locations: z
        .array(z.string())
        .nullable()
        .describe("The company headquarters locations to filter by"),
    keywords: z
        .array(z.string())
        .nullable()
        .describe("The keywords of leads that the company sells to"),
    company_url: z.string().describe("The URL of the company's website"),
    created_at: z.string(),
    industries: z
        .array(z.string())
        .nullable()
        .describe("The industry that the company sells to"),
    job_titles: z
        .array(z.string())
        .nullable()
        .describe("A list of job titles that the company sells to"),
    products: z
        .array(campaignCompanyProduct)
        .nullable()
        .describe("A list of the products sold by the company"),
    updated_at: z.string(),
    product_description: z
        .string()
        .nullable()
        .describe("A 1-line description about the company's product(s)"),
    fit_scoring_filters: fitScoringFilters
        .nullable()
        .describe(
            "The filters that will apply when verifying for company's or leads' fit to the campaign",
        ),
    include_similar_titles: z
        .boolean()
        .nullable()
        .describe(
            "Whether to include similar job titles when searching for leads",
        ),
    job_seniorities: z
        .array(z.string())
        .nullable()
        .describe("A list of job seniority levels to filter leads by"),
});

export const campaignCompanyInsert = campaignCompanyRow.partial({
    buyer_personas: true,
    company_sizes: true,
    company_overview: true,
    company_url: true,
    created_at: true,
    id: true,
    industries: true,
    job_titles: true,
    products: true,
    updated_at: true,
    locations: true,
    organization_locations: true,
    keywords: true,
    product_description: true,
});

export const campaignCompanyUpdate = campaignCompanyRow.partial();

export type CampaignCompanyRow = z.infer<typeof campaignCompanyRow>;
export type CampaignCompanyInsert = z.infer<typeof campaignCompanyInsert>;
export type CampaignCompanyUpdate = z.infer<typeof campaignCompanyUpdate>;
