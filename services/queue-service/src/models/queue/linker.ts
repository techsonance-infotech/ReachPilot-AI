import { z } from "zod";

export const linkMessageMessage = z.object({
    emailId: z.string(),
});
