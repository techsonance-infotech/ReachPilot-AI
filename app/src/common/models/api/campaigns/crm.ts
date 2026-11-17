import { z } from "zod";

export const linkedinCrmLeadsBody = z.object({
    leads: z
        .array(
            z.object({
                first_name: z.string().nullable().optional(),
                last_name: z.string().nullable().optional(),
                full_name: z.string().nullable().optional(),
                email: z.string().email().nullable().optional(),
                job_title: z.string().nullable().optional(),
                department: z.string().nullable().optional(),
                phone_number: z.string().nullable().optional(),
                mobile_number: z.string().nullable().optional(),
                linkedin_url: z.string().url().nullable().optional(),
                twitter_handle: z.string().nullable().optional(),
                lead_status: z.string().nullable().optional(),
                lead_score: z.number().min(0).max(100).nullable().optional(),
                lead_source: z.string().nullable().optional(),
                city: z.string().nullable().optional(),
                state: z.string().nullable().optional(),
                country: z.string().nullable().optional(),
                timezone: z.string().nullable().optional(),
                company: z.string().nullable().optional(),
                tags: z.array(z.string()).nullable().optional(),
                custom_fields: z.record(z.unknown()).nullable().optional(),
            }),
        )
        .min(1, "At least one lead is required"),
});

export type LinkedinCrmLeadsBody = z.infer<typeof linkedinCrmLeadsBody>;
