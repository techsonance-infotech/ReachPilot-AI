import { z } from "zod";
import { json } from "../common";

export const landingPageInfoRow = z.object({
    created_at: z.string(),
    data: json.nullable(),
    email: z.string(),
    id: z.string(),
    updated_at: z.string(),
    url: z.string().nullable(),
});

export const landingPageInfoInsert = landingPageInfoRow.partial({
    created_at: true,
    data: true,
    id: true,
    updated_at: true,
    url: true,
});

export const landingPageInfoUpdate = landingPageInfoRow.partial();

export type LandingPageInfoRow = z.infer<typeof landingPageInfoRow>;
export type LandingPageInfoInsert = z.infer<typeof landingPageInfoInsert>;
export type LandingPageInfoUpdate = z.infer<typeof landingPageInfoUpdate>;
