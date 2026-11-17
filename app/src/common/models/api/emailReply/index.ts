import { z } from "zod";

export const sendEmailReplyBody = z.object({
    originalEmailId: z.string().min(1, "Original email ID is required"),
    replyText: z.string().min(1, "Reply text is required"),
    subject: z.string().min(1, "Subject is required"),
});

export type SendEmailReplyBody = z.infer<typeof sendEmailReplyBody>;
