import { emailPsychology } from "@reachpilot-ai/db";
import { z } from "zod";

export const sellerPersonaTraitsFromLLM = z.object({
    tone: z.string().nullable().describe("The tone of the persona"),
    company_name: z
        .string()
        .nullable()
        .describe("The example company name of the persona"),
    responsibilities: z
        .array(z.string())
        .nullable()
        .describe(
            "The responsibilities of the persona, i.e. what they do in their job day-to-day",
        ),
    goals: z
        .array(z.string())
        .nullable()
        .describe("The goals of the persona in their job"),
    email_signature: z
        .string()
        .describe(
            "The email signature for the seller, in text format. Do not include the email address of the persona.",
        ),
    email_psychology: z
        .array(emailPsychology)
        .nullable()
        .describe("The psychology traits this seller uses in emails"),
    product_description: z
        .string()
        .describe("The description of producct that company provides"),
});
export type SellerPersonaTraitsFromLLM = z.infer<
    typeof sellerPersonaTraitsFromLLM
>;
