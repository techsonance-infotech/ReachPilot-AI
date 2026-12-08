import { emailPsychology } from "@reachpilot-ai/db";
import { z } from "zod";

export const generateSellerPersonaTraits = {
    input: z.object({
        name: z.string(),
        title: z.string(),
        company_name: z.string(),
        company_url: z.string(),
        company_phone_number: z.string().optional(),
        meeting_url: z.string().optional(),
        linkedin_url: z.string(),
    }),
    output: z.object({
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
    }),
};

export type GenerateSellerPersonaTraitsInput = z.infer<
    typeof generateSellerPersonaTraits.input
>;

export type GenerateSellerPersonaTraitsOutput = z.infer<
    typeof generateSellerPersonaTraits.output
>;
