import { z } from "zod";

export const emailsStatusBody = z.object({
    campaignId: z.string().uuid(),
    emails: z.array(z.string().email()),
});

export type EmailsStatusBody = z.infer<typeof emailsStatusBody>;
