import { z } from "zod";

export const getAccountFitAnalysisForCompany = {
    input: z.object({
        intentSignals: z
            .array(z.string())
            .describe(
                "Criteria used for determining the right accounts to target in sales",
            ),
        organization: z.any().describe("The organization to analyze"),
    }),
    output: z.object({
        score: z
            .number()
            .describe(
                "A score between 0 and 1 based on how fit the company is for the campaign",
            ),
        reason: z
            .string()
            .describe("A detailed explanation of the determined fit score"),
        signalsMatched: z
            .array(z.string())
            .describe("The signals that were matched"),
    }),
};
export type GetAccountFitAnalysisForCompanyInput = z.infer<
    typeof getAccountFitAnalysisForCompany.input
>;
export type GetAccountFitAnalysisForCompanyOutput = z.infer<
    typeof getAccountFitAnalysisForCompany.output
>;
