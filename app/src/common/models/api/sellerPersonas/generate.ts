import { sellerPersonaTraitsFromLLM } from "@/common/models/llm/seller-persona";
import { sellerPersonaRow, sellerPersonaInsert } from "@reachpilot-ai/db";
import { z } from "zod";

interface LinkedinSellerPersona {
    seller_persona_id: string;
    linkedin_account_id: string;
}

export interface LinkedinAccount {
    id: string;
    email: string;
    linkedin_seller_personas?: LinkedinSellerPersona[];
}

export const generateSellerPersonaBody = z.object({
    name: z.string(),
    title: z.string(),
    company_name: z.string(),
    company_url: z.string(),
    company_phone_number: z.string().optional(),
    meeting_url: z.string().optional(),
    email: z.string(),
    linkedin_url: z.string(),
});
export const getSellerPersonaProfilePicBody = z.object({
    email: z.string(),
    linkedin_url: z.string(),
});
export const sellerPersonaProfilePicResponse = z.string().nullable();

export const createSellerPersonaBody = sellerPersonaRow.partial({
    workspace_id: true,
    responsibilities: true,
    goals: true,
    email_psychology: true,
    company_phone_number: true,
    product_description: true,
    id: true,
    created_at: true,
    photo_url: true,
    updated_at: true,
});

export const sellerPersonaUpdateBody = sellerPersonaInsert.partial({
    workspace_id: true,
});

export const sellerPersonaDeleteResponse = z.object({
    success: z.boolean(),
});

export const createMailBoxSellerPersonas = z.object({
    mailboxIds: z.array(z.string()),
    personaId: z.string(),
});

export const updateMailBoxSellerPersonas = createMailBoxSellerPersonas;

export const createLinkedinSellerPersonas = z.object({
    linkedin_id: z.string(),
    personaId: z.string(),
});

export const updateLinkedinSellerPersonas = createLinkedinSellerPersonas;

export const deleteLinkedinSellerPersonas = z.object({
    personaId: z.string(),
});

export const createSellerPersonaWithMailboxBody = z.object({
    createSellerPersonaBody: createSellerPersonaBody,
    mailbox_ids: z.array(z.string()),
    linkedin_id: z.string().optional(),
});

export type GenerateSellerPersonaBody = z.infer<
    typeof generateSellerPersonaBody
>;
export type GenerateSellerPersonaResponse = z.infer<
    typeof sellerPersonaTraitsFromLLM
>;
export type CreateSellerPersonaBody = z.infer<typeof createSellerPersonaBody>;
export type SellerPersonaUpdateBody = z.infer<typeof sellerPersonaUpdateBody>;
export type SellerPersonaDeleteResponse = z.infer<
    typeof sellerPersonaDeleteResponse
>;
export type CreateMailBoxSellerPersonas = z.infer<
    typeof createMailBoxSellerPersonas
>;
export type UpdateMailBoxSellerPersonas = z.infer<
    typeof updateMailBoxSellerPersonas
>;
export type CreateLinkedinSellerPersonas = z.infer<
    typeof createLinkedinSellerPersonas
>;
export type UpdateLinkedinSellerPersonas = z.infer<
    typeof updateLinkedinSellerPersonas
>;
export type CreateSellerPersonaWithMailboxBody = z.infer<
    typeof createSellerPersonaWithMailboxBody
>;
export type GrabSellerPersonaProfilePic = z.infer<
    typeof getSellerPersonaProfilePicBody
>;
export type GrabSellerPersonaProfilePicResponse = z.infer<
    typeof sellerPersonaProfilePicResponse
>;
export type DeleteLinkedinSellerPersonas = z.infer<
    typeof deleteLinkedinSellerPersonas
>;
