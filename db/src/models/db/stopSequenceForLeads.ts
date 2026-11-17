import { z } from "zod";

export const stopSequenceForLeadsRow = z.object({
    id: z.string(),
    campaign_id: z.string(),
    email: z.string().nullable(),
    created_at: z.string(),
});

export type StopSequenceForLeadsRow = z.infer<typeof stopSequenceForLeadsRow>;
