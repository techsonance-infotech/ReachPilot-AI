import {
    UserIdentity,
    UserAppMetadata,
    UserMetadata,
} from "@supabase/supabase-js";
import { z } from "zod";

export const userAppMetadata = z.record(z.string(), z.any()).and(
    z.object({
        provider: z.string().optional(),
    }),
) as z.ZodType<UserAppMetadata>;

export const userIdentity = z.object({
    id: z.string(),
    user_id: z.string(),
    identity_data: z.record(z.string(), z.any()).optional() as z.ZodType<
        UserIdentity["identity_data"]
    >,
    identity_id: z.string(),
    provider: z.string(),
    created_at: z.string().optional(),
    last_sign_in_at: z.string().optional(),
    updated_at: z.string().optional(),
});

export const factor = z.object({
    /** ID of the factor. */
    id: z.string(),

    /** Friendly name of the factor, useful to disambiguate between multiple factors. */
    friendly_name: z.string().optional(),

    /**
     * Type of factor. Only `totp` supported with this version but may change in
     * future versions.
     */
    factor_type: z.string().or(z.enum(["totp"])),

    /** Factor's status. */
    status: z.enum(["verified", "unverified"]),

    created_at: z.string(),
    updated_at: z.string(),
});

export const userRow = z.object({
    id: z.string(),
    app_metadata: userAppMetadata,
    user_metadata: z.record(z.string(), z.any()) as z.ZodType<UserMetadata>,
    aud: z.string(),
    confirmation_sent_at: z.string().optional(),
    recovery_sent_at: z.string().optional(),
    email_change_sent_at: z.string().optional(),
    new_email: z.string().optional(),
    new_phone: z.string().optional(),
    invited_at: z.string().optional(),
    action_link: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    created_at: z.string(),
    confirmed_at: z.string().optional(),
    email_confirmed_at: z.string().optional(),
    phone_confirmed_at: z.string().optional(),
    last_sign_in_at: z.string().optional(),
    role: z.string().optional(),
    updated_at: z.string().optional(),
    identities: z.array(userIdentity).optional(),
    is_anonymous: z.boolean().optional(),
    factors: z.array(factor).optional(),
});

export type UserRow = z.infer<typeof userRow>;
