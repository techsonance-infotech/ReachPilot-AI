import { z } from "zod";

export const linkedinAccountRow = z.object({
    id: z.string(),
    email: z.string().email({ message: "Invalid email" }),
    linkedin_url: z.string().url({ message: "Invalid LinkedIn URL" }),
    reference_id: z.string().min(1, { message: "Reference ID is required" }),
    workspace_id: z.string(),
    linkedin_seller_personas: z
        .array(
            z.object({
                seller_persona_id: z
                    .string()
                    .uuid()
                    .refine((value) => value !== "", {
                        message: "The sender persona ID is required",
                    })
                    .describe("The ID of the associated seller persona"),
                linkedin_account_id: z
                    .string()
                    .uuid()
                    .refine((value) => value !== "", {
                        message: "The sender persona ID is required",
                    })
                    .describe("The ID of the associated seller persona"),
            }),
        )
        .optional()
        .default([])
        .nullable(),
    linkedin_account_type: z
        .enum(["basic", "sales_navigator"])
        .default("basic")
        .describe(
            "The account type associated seller persona either(basic account or sales navigator account)",
        ),
    linkedin_connect_used: z.number().default(0),
    linkedin_message_used: z.number().default(0),
    linkedin_interact_used: z.number().default(0),
    linkedin_follow_used: z.number().default(0),
    linkedin_leadsearch_used: z.number().default(0),
    usage_reset_date: z.string().default(() => new Date().toISOString()),
});

export const linkedinAccountInsert = linkedinAccountRow.partial({
    id: true,
    linkedin_seller_personas: true,
    linkedin_account_type: true,
});

export const linkedinAccountUpdate = linkedinAccountRow.partial({
    linkedin_seller_personas: true,
});
export const linkedinAccountDelete = z.object({
    id: z.string().uuid({ message: "A valid UUID is required for deletion" }),
});

export type LinkedinAccountRow = z.infer<typeof linkedinAccountRow>;
export type LinkedinAccountInsert = z.infer<typeof linkedinAccountInsert>;
export type LinkedinAccountUpdate = z.infer<typeof linkedinAccountUpdate>;
export type LinkedinAccountDelete = z.infer<typeof linkedinAccountDelete>;
