import { z } from "zod";

export const getCompanyFitForCampaign = {
    input: z.object({
        companyName: z.string().describe("The name of the seller's company"),
        companyUrl: z.string().describe("The URL of the seller's company"),
        campaignOffer: z
            .string()
            .describe("The offer of the seller's campaign"),
        campaignProduct: z
            .string()
            .describe("The product of the seller's campaign"),
        buyerCompanyName: z
            .string()
            .describe("The name of the buyer's company"),
        buyerCompanyUrl: z.string().describe("The URL of the buyer's company"),
        fitPrompt: z
            .string()
            .describe("The criteria for a buyer's company to be a fit"),
        unfitPrompt: z
            .string()
            .describe("The criteria for a buyer's company to be unfit"),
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
    }),
};
export type GetCompanyFitForCampaignInput = z.infer<
    typeof getCompanyFitForCampaign.input
>;
export type GetCompanyFitForCampaignOutput = z.infer<
    typeof getCompanyFitForCampaign.output
>;
