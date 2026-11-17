import { z } from "zod";

export const generateBuyerPersonaTraitsOptions = z.object({
    companyName: z.string(),
    jobTitle: z.string(),
    products: z.array(
        z.object({
            name: z.string().describe("The name of the product"),
            description: z
                .string()
                .describe(
                    "A brief description of the product, no more than 100 words long.",
                ),
        }),
    ),
    leads: z.array(z.any()),
});
export type GenerateBuyerPersonaTraitsOptions = z.infer<
    typeof generateBuyerPersonaTraitsOptions
>;

export const generateBuyerPersonaTraits = {
    input: z.object({
        companyName: z.string(),
        jobTitle: z.string(),
        products: z.string(),
        leads: z.string(),
    }),
    output: z.object({
        challenges: z
            .array(z.string())
            .describe(
                "Research-backed challenges faced by the persona in their job. Each challenge must be 2-3 lines long and include: specific industry statistics or survey data (e.g., '73% of CTOs report...'), concrete financial impact or time costs (e.g., 'costing companies an average of $2.4M annually'), industry-specific technical details or process inefficiencies, references to recent trends or regulatory changes, and real-world examples where possible. NEVER use generic phrases like 'ensuring security' - always provide specific, measurable challenges with supporting data.",
            ),
        tantalizing_offers: z
            .array(z.string())
            .describe(
                "Compelling offers that the persona would be interested in. Each offer must be 2-3 lines long and include: specific value propositions with concrete numbers (e.g., 'Free security audit worth $5,000'), time-sensitive elements with specific deadlines or limited availability, exclusive access to tools, reports, or consultations not publicly available, personalized assessments or benchmarking against industry standards, and free trials, pilots, or proof-of-concept projects with specific scope. NEVER use generic phrases like 'exclusive access to latest features' - always provide specific, valuable offers with clear monetary or time value.",
            ),
        solutions: z
            .array(z.string())
            .describe(
                "Research-backed solutions to the challenges faced by the persona. Each solution must be 2-3 lines long and include: specific features or capabilities of the company's product/service, quantified benefits (e.g., '30% reduction in processing time', '99.9% uptime guarantee'), ROI projections or cost savings with specific numbers, technical specifications or integration capabilities, and customer success metrics or benchmark comparisons. NEVER use generic phrases like 'enterprise-grade features' - always provide specific, quantifiable solutions with concrete benefits.",
            ),
    }),
};

export type GenerateBuyerPersonaTraitsInput = z.infer<
    typeof generateBuyerPersonaTraits.input
>;
export type GenerateBuyerPersonaTraitsOutput = z.infer<
    typeof generateBuyerPersonaTraits.output
>;
