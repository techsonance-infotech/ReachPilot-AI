import { z } from "zod";
export const linkedinSellerPersonaRow = z.object({
    linkedin_id: z
        .string()
        .uuid()
        .refine((value) => value !== "", {
            message: "The linkedin ID is required",
        })
        .describe("The ID of the associated linkedin"),
    seller_persona_id: z
        .string()
        .uuid()
        .refine((value) => value !== "", {
            message: "The sender persona ID is required",
        })
        .describe("The ID of the associated seller persona"),
    created_at: z
        .string()
        .optional()
        .describe("The creation timestamp of the linkedin seller persona"),
    updated_at: z
        .string()
        .optional()
        .describe("The update timestamp of the linkedin seller persona"),
});
export const linkedinSellerPersonaInsert = z.object({
    linkedin_id: z.string().uuid(),
    personaId: z.string().uuid(),
});

export const linkedinSellerPersonaGet = z.object({
    linkedin_id: z.string().uuid(),
});

export type linkedinSellerPersonaRow = z.infer<typeof linkedinSellerPersonaRow>;
export type linkedinSellerPersonaInsert = z.infer<
    typeof linkedinSellerPersonaInsert
>;
export type linkedinSellerPersonaGet = z.infer<typeof linkedinSellerPersonaGet>;
