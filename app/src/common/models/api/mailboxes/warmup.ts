import { z } from "zod";

export const updateEmailWarmupBody = z.object({
    enabled: z.boolean().describe("To enable or disable the email warmup"),
});
export type UpdateEmailWarmupBody = z.infer<typeof updateEmailWarmupBody>;
