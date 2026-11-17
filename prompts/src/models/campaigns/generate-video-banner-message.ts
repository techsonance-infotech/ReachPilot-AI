import { z } from "zod";

export const generateVideoBannerMessage = {
    input: z.object({
        companyName: z.string().describe("The name of the company"),
        productDescription: z
            .string()
            .describe("The description of the product"),
        lead: z.any().describe("The lead to generate the banner message for"),
        uniqueValueProposition: z
            .string()
            .describe("The unique value proposition of the product"),
        keyBenefit: z.string().describe("The key benefit of the product"),
        tone: z
            .enum(["professional", "friendly", "urgent", "empathetic"])
            .describe("The tone of the banner message"),
        maxLength: z
            .number()
            .describe("The maximum length of the banner message"),
    }),
    output: z.object({
        message: z.string().describe("The personalized banner message"),
        landingPageTitle: z
            .string()
            .describe("The personalized landing page title for the video"),
        reasoning: z
            .string()
            .nullable()
            .describe(
                "Explanation of how the message was tailored to the lead",
            ),
    }),
};

export type GenerateVideoBannerMessageInput = z.infer<
    typeof generateVideoBannerMessage.input
>;
export type GenerateVideoBannerMessageOutput = z.infer<
    typeof generateVideoBannerMessage.output
>;
