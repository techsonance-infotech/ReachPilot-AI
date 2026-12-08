import { emailWithQualityScore } from "@reachpilot-ai/db";
import { z } from "zod";

export const emailFeedbackBody = z.object({
    emails: z.array(emailWithQualityScore),
    feedback: z.string(),
});

export type EmailFeedbackBody = z.infer<typeof emailFeedbackBody>;
