import { z } from "zod";

export const emailVerificationBody = z.object({
    email: z.string(),
});

export type EmailVerificationBody = z.infer<typeof emailVerificationBody>;
