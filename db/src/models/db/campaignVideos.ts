import { contactRow } from "./contacts";
import { z } from "zod";
import { videoJobStatus } from "./enums";

export const campaignVideoRow = z.object({
    id: z.string().describe("The ID of the video"),
    title: z.string().nullable().describe("The title of the page"),
    message_text: z
        .string()
        .nullable()
        .describe("The message shown in the landing page"),
    message_html: z
        .string()
        .nullable()
        .describe("The message in HTML shown in the landing page"),
    video_url: z
        .string()
        .nullable()
        .describe("The URL of the video shown in the landing page"),
    gif_url: z
        .string()
        .nullable()
        .describe("The URL of the gif shown in the email"),
    calendly_url: z
        .string()
        .nullable()
        .describe("The calendly URL shown in the landing page"),
    meeting_url: z
        .string()
        .nullable()
        .describe(
            "The CTA url shown at the bottom of the landing page as a button",
        ),
    contact_id: z
        .string()
        .nullable()
        .describe("The contact ID associated with the video"),
    workspace_id: z
        .string()
        .describe("The workspace ID associated with the video"),
    campaign_id: z
        .string()
        .nullable()
        .describe("The campaign ID associated with the video"),
    banner_text: z
        .string()
        .nullable()
        .describe("The banner text shown in the email"),
    video_status: videoJobStatus.nullable().describe("The status of the video"),

    created_at: z.string(),
    updated_at: z.string(),
});

export const campaignVideoInsert = campaignVideoRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
    contact_id: true,
});

export const campaignVideoUpdate = campaignVideoRow.partial();

export type CampaignVideoRow = z.infer<typeof campaignVideoRow>;
export type CampaignVideoInsert = z.infer<typeof campaignVideoInsert>;
export type CampaignVideoUpdate = z.infer<typeof campaignVideoUpdate>;

export const campaignVideoRowWithRelationships = campaignVideoRow.extend({
    contacts: contactRow,
});
export type CampaignVideoWithRelationships = z.infer<
    typeof campaignVideoRowWithRelationships
>;
