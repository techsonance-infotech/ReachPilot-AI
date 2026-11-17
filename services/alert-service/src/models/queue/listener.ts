import { z } from "zod";

export const listenerType = z.enum([
    "MailboxDisconnected",
    "MailboxReconnected",
    "CampaignGenerationError",
    "CrawlingError",
    "ApolloRateLimitError",
    "ApolloGenericError",
    "PerplexityError",
]);
export type ListenerType = z.infer<typeof listenerType>;

export const listenerPayload = z.discriminatedUnion("type", [
    z.object({
        type: z.literal(listenerType.Values.MailboxDisconnected),
        data: z.object({
            mailboxId: z.string(),
            message: z.string(),
            reasonForDisconnection: z.enum(["send_error", "sync_error"]),
        }),
        timestamp: z.string(),
    }),
    z.object({
        type: z.literal(listenerType.Values.MailboxReconnected),
        data: z.object({
            mailboxId: z.string(),
        }),
        timestamp: z.string(),
    }),
    z.object({
        type: z.literal(listenerType.Values.CampaignGenerationError),
        data: z.object({
            campaignId: z.string(),
            message: z.string(),
            websiteUrl: z.string(),
        }),
        timestamp: z.string(),
    }),
    z.object({
        type: z.literal(listenerType.Values.CrawlingError),
        data: z.object({
            message: z.string(),
            websiteUrl: z.string(),
            workspaceId: z.string(),
        }),
        timestamp: z.string(),
    }),
    z.object({
        type: z.literal(listenerType.Values.ApolloRateLimitError),
        data: z.object({
            secondsLeftUntilReset: z.string(),
            usage: z.object({
                daily: z.string(),
                hourly: z.string(),
                minute: z.string(),
            }),
        }),
        timestamp: z.string(),
    }),
    z.object({
        type: z.literal(listenerType.Values.ApolloGenericError),
        data: z.object({
            apolloRequestBody: z.any(),
            axiosResponseBody: z.any(),
            message: z.string(),
        }),
        timestamp: z.string(),
    }),
    z.object({
        type: z.literal(listenerType.Values.PerplexityError),
        data: z.object({
            axiosResponseBody: z.any(),
            message: z.string(),
        }),
        timestamp: z.string(),
    }),
]);

export type ListenerPayload = z.infer<typeof listenerPayload>;

export const mailboxDisconnectedPayload = listenerPayload.options[0];
export type MailboxDisconnectedPayload = z.infer<
    typeof mailboxDisconnectedPayload
>;

export const mailboxReconnectedPayload = listenerPayload.options[1];
export type MailboxReconnectedPayload = z.infer<
    typeof mailboxReconnectedPayload
>;

export const campaignErrorPayload = listenerPayload.options[2];
export type CampaignErrorPayload = z.infer<typeof campaignErrorPayload>;
