import { z } from "zod";

export const profileRow = z.object({
    customer_id: z.string().nullable(),
    email: z.string().nullable(),
    first_name: z.string().nullable(),
    has_access: z.boolean().nullable(),
    id: z.string().describe("The user_id for this profile"),
    last_name: z.string().nullable(),
    price_id: z.string().nullable(),
    signature: z.string().nullable(),
});

export const profileInsert = profileRow.partial({
    customer_id: true,
    email: true,
    first_name: true,
    has_access: true,
    last_name: true,
    price_id: true,
    signature: true,
});

export const profileUpdate = profileRow.partial();

export type ProfileRow = z.infer<typeof profileRow>;
export type ProfileInsert = z.infer<typeof profileInsert>;
export type ProfileUpdate = z.infer<typeof profileUpdate>;
