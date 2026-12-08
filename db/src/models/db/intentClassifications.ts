import { z } from "zod";
import { json } from "../common";

export const intentClassificationStage = z.enum([
    "idea",
    "pre-dev",
    "mvp",
    "scaling",
    "unknown",
]);
export type IntentClassificationStage = z.infer<
    typeof intentClassificationStage
>;

export const intentClassificationService = z.enum([
    "app",
    "web",
    "ai",
    "automation",
    "other",
]);
export type IntentClassificationService = z.infer<
    typeof intentClassificationService
>;

export const intentClassificationRow = z.object({
    id: z.string().uuid(),
    post_id: z.string().uuid(),
    is_buyer: z.boolean(),
    is_hiring_employee: z.boolean(),
    is_vendor_or_bde: z.boolean(),
    stage: intentClassificationStage,
    service_needed: intentClassificationService,
    decision_maker: z.boolean(),
    country: z.string().nullable(),
    confidence: z.number().int().min(0).max(100),
    reason: z.string(),
    model: z.string(),
    prompt_version: z.string(),
    raw_response: json.nullable(),
    created_at: z.string(),
});

export const intentClassificationInsert = intentClassificationRow.partial({
    id: true,
    country: true,
    raw_response: true,
    created_at: true,
});

export const intentClassificationUpdate = intentClassificationRow.partial();

export type IntentClassificationRow = z.infer<typeof intentClassificationRow>;
export type IntentClassificationInsert = z.infer<
    typeof intentClassificationInsert
>;
export type IntentClassificationUpdate = z.infer<
    typeof intentClassificationUpdate
>;
