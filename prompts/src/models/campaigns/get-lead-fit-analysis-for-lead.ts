import { z } from "zod";

export const getLeadFitAnalysisForLead = {
    input: z.object({
        intentSignals: z
            .array(z.string())
            .describe(
                "Criteria used for determining the right leads to target in sales",
            ),
        lead: z
            .object({
                name: z.string().optional(),
                email: z.string().nullable().optional(),
                country: z.string().nullable().optional(),
                company_size: z.string().nullable().optional(),
                title: z.string().nullable().optional(),
                company: z.string().optional(),
            })
            .describe("The lead to analyze"),
    }),
    output: z.object({
        score: z
            .number()
            .describe(
                "A score between 0 and 100 based on how fit the lead is for the campaign",
            ),
        reason: z
            .string()
            .describe("A detailed explanation of the determined fit score"),
        signalsMatched: z
            .array(z.string())
            .describe("The signals that were matched"),
    }),
};
export type GetLeadFitAnalysisForLeadInput = z.infer<
    typeof getLeadFitAnalysisForLead.input
>;
export type GetLeadFitAnalysisForLeadOutput = z.infer<
    typeof getLeadFitAnalysisForLead.output
>;
