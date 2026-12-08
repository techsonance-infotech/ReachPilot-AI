import { emailWithQualityScore } from "@reachpilot-ai/db";
import { z } from "zod";

export const sendTestEmailBody = z.object({
    email: emailWithQualityScore,
    campaignId: z.string(),
    workspaceId: z.string(),
    recipientEmail: z.string().email("Invalid recipient email"),
    recipientName: z.string().optional(),
    recipientContactId: z.string(),
    selectedEmailIndex: z
        .object({
            sequenceIndex: z.number(),
            emailIndex: z.number(),
        })
        .optional(),
    isProcessingVideo: z.boolean(),
    videoGenerationJobId: z.string().optional(),
    videoHtml: z.string().optional(),
    senderEmail: z.string().min(1, "Sender email is required"),
    emailSequenceNumber: z.number().min(1).max(4).optional(),
});

export type SendTestEmailBody = z.infer<typeof sendTestEmailBody>;
