import { z } from "zod";
import { json } from "../common";
import { linkedinActionStatus, linkedinActionType } from "./enums";

export const linkedinActionLogRow = z.object({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    campaign_id: z.string().uuid().nullable(),
    action_type: linkedinActionType,
    target_url: z.string().nullable(),
    status: linkedinActionStatus.default("SUCCESS"),
    idempotency_key: z.string().nullable(),
    error_message: z.string().nullable(),
    metadata: json.nullable(),
    created_at: z.string(),
});

export const linkedinActionLogInsert = linkedinActionLogRow.partial({
    id: true,
    campaign_id: true,
    target_url: true,
    status: true,
    idempotency_key: true,
    error_message: true,
    metadata: true,
    created_at: true,
});

export const linkedinActionLogUpdate = linkedinActionLogRow.partial();

export type LinkedinActionLogRow = z.infer<typeof linkedinActionLogRow>;
export type LinkedinActionLogInsert = z.infer<typeof linkedinActionLogInsert>;
export type LinkedinActionLogUpdate = z.infer<typeof linkedinActionLogUpdate>;
