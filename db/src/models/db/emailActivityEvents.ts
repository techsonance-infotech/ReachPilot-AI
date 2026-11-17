import { z } from "zod";
import { json } from "../common";
import { emailActivityEventType } from "./enums";

export const emailActivityEventRow = z.object({
    id: z.string(),
    email_id: z.string(),
    payload: json,
    type: emailActivityEventType,
    timestamp: z.string().nullable(),
    created_at: z.string().nullable().describe("When the event was created."),
});

export const emailActivityEventInsert = emailActivityEventRow.partial({
    created_at: true,
    id: true,
    timestamp: true,
});

export const emailActivityEventUpdate = emailActivityEventRow.partial();

export type EmailActivityEventRow = z.infer<typeof emailActivityEventRow>;
export type EmailActivityEventInsert = z.infer<typeof emailActivityEventInsert>;
export type EmailActivityEventUpdate = z.infer<typeof emailActivityEventUpdate>;
