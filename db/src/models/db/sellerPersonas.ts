import { z } from "zod";
import { emailPsychology } from "./enums";

export const sellerPersonaRow = z.object({
    id: z.string().describe("The unique ID for this persona"),
    workspace_id: z.string().describe("The workspace who created this seller"),
    company_name: z
        .string()
        .describe("The example company name of the persona"),
    company_url: z
        .string()
        .describe("The URL for the company this persona represents"),
    created_at: z.string(),
    email_psychology: z
        .array(emailPsychology)
        .nullable()
        .describe("The psychology traits this seller uses in emails"),
    goals: z
        .array(z.string())
        .nullable()
        .describe("The goals of the persona in their job"),
    linkedin_url: z
        .string()
        .nullable()
        .describe("The seller's linkedin profile URL"),
    name: z.string().describe("The name of the persona"),
    owner_email: z
        .string()
        .nullable()
        .describe("The email for the owner of this seller"),
    photo_url: z
        .string()
        .nullable()
        .describe("The profile photo for the seller"),
    responsibilities: z
        .array(z.string())
        .nullable()
        .describe(
            "The responsibilities of the persona, i.e. what they do in their job day-to-day",
        ),
    signature_html: z
        .string()
        .describe("The email signature for the seller, in HTML format"),
    signature_text: z
        .string()
        .describe("The email signature for the seller, in text format"),
    title: z.string().describe("The job title of the persona"),
    updated_at: z.string(),
    meeting_url: z
        .string()
        .nullable()
        .describe("The book a meeting URL for the person"),
    company_phone_number: z
        .string()
        .nullable()
        .describe("The phone number for the company"),
    tone: z.string().nullable().describe("The tone of the person"),
    product_description: z
        .string()
        .nullable()
        .describe("The description of the product the person is selling"),
});

export const sellerPersonaInsert = sellerPersonaRow.partial({
    created_at: true,
    email_psychology: true,
    goals: true,
    id: true,
    linkedin_url: true,
    owner_email: true,
    photo_url: true,
    responsibilities: true,
    meeting_url: true,
    tone: true,
    product_description: true,
    company_phone_number: true,
    updated_at: true,
});

export const sellerPersonaUpdate = sellerPersonaRow.partial();

export type SellerPersonaRow = z.infer<typeof sellerPersonaRow>;
export type SellerPersonaInsert = z.infer<typeof sellerPersonaInsert>;
export type SellerPersonaUpdate = z.infer<typeof sellerPersonaUpdate>;
