import { z } from "zod";

export const workspaceRow = z.object({
    id: z.string(),
    name: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    status: z.string().nullable(),
    owner_id: z.string(),
    subscription_id: z.string().nullable(),
    owner_email: z.string().optional(),
    stripe_customer_id: z.string().nullable().optional(),
    has_default_payment_method: z.boolean().nullable().optional(),
    skipped_onboarding_steps: z.array(z.string()).nullable(),
});

export const workspaceInsert = workspaceRow.partial({
    created_at: true,
    status: true,
    id: true,
    name: true,
    owner_id: true,
    subscription_id: true,
    updated_at: true,
    skipped_onboarding_steps: true,
});

export const workspaceUpdate = workspaceRow.partial();

export type WorkspaceRow = z.infer<typeof workspaceRow>;
export type WorkspaceInsert = z.infer<typeof workspaceInsert>;
export type WorkspaceUpdate = z.infer<typeof workspaceUpdate>;

export type WorkspaceWithRole = WorkspaceRow & {
    role: string;
    member_count: number;
};
