import { SendTestEmailBody } from "@/common/models/api/emailTests";
import * as db from "./database";
import log from "@/server/utils/log";
import { EmailTestStatus } from "../../../../../db/src/types/knex";
import { ApiError } from "@/common/models/api/ApiError";
import {
    CampaignEmailSequence,
    videoJobStatus,
    emailStatus,
    EmailInsert,
} from "@reachpilot-ai/db";
import {
    getCampaignVideoHTML,
    getCampaignVideoText,
    appendHtmlEmbedImageToEmail,
    appendTextEmbedImageToEmail,
} from "@/server/utils/emails";
import {
    insertVideoIntoHtml,
    insertVideoIntoText,
} from "@/common/utils/emails/convert";
import { getCustomDomainByDomain } from "@/server/components/custom-domains/database";
import { extractDomainFromSenderEmail } from "@/common/utils/convert";
import { getCampaign } from "@/server/components/campaigns/database";
import { getFirstNameFromFullName } from "@/client/utils/campaign";
import { getMailboxByEmail } from "@/server/components/mailboxes/database";
import { insertEmails } from "@/server/components/emails/database";
import pg from "@/server/services/db";

// Function to replace persona name with recipient name in email content
function replacePersonaNameWithRecipient(
    content: string,
    personaName: string,
    recipientName: string,
): string {
    if (!personaName || !recipientName) {
        return content;
    }

    const personaFirstName = getFirstNameFromFullName(personaName);
    const recipientFirstName = getFirstNameFromFullName(recipientName);

    // Skip replacement if personaFirstName is empty after extraction
    if (!personaFirstName || !recipientFirstName) {
        return content;
    }
    // Use word boundaries to match only whole words, not parts of words/URLs
    const regex = new RegExp(`\\b${personaFirstName}\\b`, "g");

    return content.replace(regex, recipientFirstName);
}

export const sendTestEmail = async (body: SendTestEmailBody) => {
    try {
        if (!body.email.body_html || !body.email.body_text) {
            throw new ApiError({
                message: "Email body is required",
                status: 400,
            });
        }

        if (!body.email.subject) {
            throw new ApiError({
                message: "Email subject is required",
                status: 400,
            });
        }

        // Get campaign details
        const campaign = await getCampaign(body.workspaceId, body.campaignId);
        if (!campaign) {
            throw new ApiError({
                message: "Campaign not found",
                status: 404,
            });
        }

        // Get mailbox details
        let mailbox = null;
        if (body.senderEmail && body.senderEmail !== "default") {
            mailbox = await getMailboxByEmail(
                body.workspaceId,
                body.senderEmail,
            );
            if (!mailbox) {
                throw new ApiError({
                    message: "Selected mailbox not found",
                    status: 400,
                });
            }
        } else {
            throw new ApiError({
                message: "Please select a specific sender mailbox",
                status: 400,
            });
        }

        // Get the persona name from the selected email sequence
        const emailSequences =
            campaign?.metadata?.wizard?.steps?.emails?.emailSequences || [];
        const selectedEmailSequence =
            emailSequences[body.selectedEmailIndex?.sequenceIndex || 0];
        const personaName = selectedEmailSequence?.persona?.name || "";

        log.info("Personalizing email content for test email", {
            personaName,
            recipientName: body.recipientName,
            sequenceIndex: body.selectedEmailIndex?.sequenceIndex,
            senderEmail: body.senderEmail,
        });

        // Replace persona name with recipient name in email content
        let processedHtml = replacePersonaNameWithRecipient(
            body.email.body_html,
            personaName,
            body.recipientName || "",
        );
        let processedText = replacePersonaNameWithRecipient(
            body.email.body_text,
            personaName,
            body.recipientName || "",
        );
        const processedSubject = replacePersonaNameWithRecipient(
            body.email.subject,
            personaName,
            body.recipientName || "",
        );

        // Determine which email sequence we're dealing with (default to 1 if not provided)
        const emailSequenceIndex = (body.emailSequenceNumber || 1) - 1; // Convert to 0-based index
        const campaignOffer = campaign.offer[emailSequenceIndex];

        // Handle embedded images
        if (campaignOffer?.embed_image_url) {
            processedHtml = appendHtmlEmbedImageToEmail(
                processedHtml,
                campaignOffer.embed_image_url,
            );
            processedText = appendTextEmbedImageToEmail(
                processedText,
                campaignOffer.embed_image_url,
            );
        }

        // Handle the video if available
        if (body.email.video?.status === videoJobStatus.Values.SUCCESS) {
            const videoEmail = body.email.video as Extract<
                CampaignEmailSequence["emails"][number]["video"],
                { status: typeof videoJobStatus.Values.SUCCESS }
            >;

            const landingPageUrl = new URL(videoEmail.landing_page_url);
            const gifUrl = new URL(videoEmail.gif_url);

            if (body.senderEmail) {
                const domain = extractDomainFromSenderEmail(body.senderEmail);
                if (domain) {
                    const customDomain = await getCustomDomainByDomain(domain);
                    if (customDomain) {
                        landingPageUrl.host = customDomain.domain;
                        gifUrl.host = customDomain.domain;
                    }
                }
            }

            const videoHtml = await getCampaignVideoHTML(
                gifUrl.toString(),
                landingPageUrl.toString(),
            );
            const videoText = await getCampaignVideoText(
                landingPageUrl.toString(),
            );

            processedHtml = insertVideoIntoHtml(processedHtml, videoHtml);
            processedText = insertVideoIntoText(processedText, videoText);
        }

        // Check for file attachments
        const hasAttachments = Boolean(campaignOffer?.attach_file_url);

        // Create email record for insertion into emails table
        const emailRecord: EmailInsert = {
            campaign_id: body.campaignId,
            mailbox_id: mailbox.id,
            workspace_id: body.workspaceId,
            contact_id: body.recipientContactId,
            from_email: mailbox.email,
            to_email: [body.recipientEmail],
            subject: processedSubject,
            body_html: processedHtml,
            body_text: processedText,
            status: emailStatus.Values.Scheduled,
            has_attachments: hasAttachments,
            sequence_number: body.emailSequenceNumber || 1,
            send_at: new Date().toISOString(), // Send immediately
        };

        // Insert email into emails table
        await insertEmails([emailRecord]);

        // Enqueue SendEmails task directly so test email is dispatched immediately without waiting for cron
        try {
            await pg.raw(
                `SELECT graphile_worker.add_job('SendEmails', json_build_object('mailboxId', ?::text), job_key => 'SendEmails-' || ?::text, job_key_mode => 'unsafe_dedupe')`,
                [mailbox.id, mailbox.id],
            );
        } catch (jobErr) {
            log.warn("Failed to immediately enqueue SendEmails job for test email", { jobErr });
        }

        return {
            message:
                "Test email has been scheduled and will be sent automatically!",
            success: true,
        };
    } catch (error) {
        log.error("Failed to schedule test email", {
            error,
            campaignId: body.campaignId,
            workspaceId: body.workspaceId,
            recipientEmail: body.recipientEmail,
            senderEmail: body.senderEmail,
        });
        throw error;
    }
};
