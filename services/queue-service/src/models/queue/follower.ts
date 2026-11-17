import { z } from "zod";

export const followMessageMessage = z.object({
    email_id: z.string(),
});
