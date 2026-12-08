import { CampaignEmailSequence, videoJobStatus } from "@reachpilot-ai/db";
import {
    getCampaignMetadata,
    getPendingTestEmailRequests,
    updateTestEmailRequestStatus,
} from "./database";
import { sendEmail } from "@/services/mailgun";
import { EmailTestStatus } from "../../../../../db/src/types/knex";
import {
    getCampaignVideoHTML,
    getCampaignVideoText,
    insertVideoIntoHtml,
    insertVideoIntoText,
} from "@/utils/email";
import { GenerateEmailOutput } from "@reachpilot-ai/prompts/src/models/emails/generate-email";

export const processPendingTestEmailRequests = async () => {
    const pendingTestEmailRequests = await getPendingTestEmailRequests();

    for (const emailRequest of pendingTestEmailRequests) {
        const campaignMetadata = await getCampaignMetadata(
            emailRequest.campaign_id,
        );
        const matchingVideoEmail =
            campaignMetadata?.wizard?.steps?.emails?.emailSequences
                ?.flatMap((seq) => seq.emails)
                .find(
                    (email) =>
                        email.video &&
                        email.video.status === videoJobStatus.Values.SUCCESS &&
                        email.video.campaign_video_id ===
                            emailRequest.video_generation_job_id,
                );

        const isVideoProcessed = !!matchingVideoEmail;
        const email = emailRequest.email as GenerateEmailOutput;

        if (!isVideoProcessed) {
            continue;
        }

        const videoEmail = matchingVideoEmail.video as Extract<
            CampaignEmailSequence["emails"][number]["video"],
            { status: typeof videoJobStatus.Values.SUCCESS }
        >;

        const videoHtml = getCampaignVideoHTML(
            videoEmail.gif_url,
            videoEmail.landing_page_url,
        );
        const videoText = getCampaignVideoText(videoEmail.landing_page_url);
        const processedHtml = insertVideoIntoHtml(email.body_html, videoHtml);
        const processedText = insertVideoIntoText(email.body_text, videoText);

        await sendEmail({
            subject: email.subject,
            to: emailRequest.recipient_email,
            text: processedText,
            html: processedHtml,
        });

        await updateTestEmailRequestStatus(
            emailRequest.id,
            EmailTestStatus.Sent,
        );

        continue;
    }
};
