import { SendEmailReplyBody } from "@/common/models/api/emailReply";
import { ApiError } from "@/common/models/api/ApiError";
import { EmailInsert, emailStatus } from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { insertEmails } from "@/server/components/emails/database";
import log from "@/server/utils/log";

export const sendEmailReply = async (
    body: SendEmailReplyBody,
    workspaceId: string,
) => {
    try {
        const supabase = createSupabaseServiceClient();

        // Get the original email details
        const { data: originalEmail, error: emailError } = await supabase
            .from("emails")
            .select("*")
            .eq("id", body.originalEmailId)
            .eq("workspace_id", workspaceId)
            .single();

        if (emailError || !originalEmail) {
            throw new ApiError({
                message: "Original email not found",
                status: 404,
            });
        }

        // Determine reply-to email (the sender of the original email if it was received, or the recipient if it was sent)
        let replyToEmail: string;
        let fromEmail: string;

        if (originalEmail.status === emailStatus.Values.Received) {
            // If the original email was received, reply to the sender
            replyToEmail = originalEmail.from_email;
            // Use the original recipient as the sender (our mailbox)
            fromEmail = originalEmail.to_email?.[0] || originalEmail.from_email;
        } else {
            // If the original email was sent by us, reply to the recipient
            replyToEmail = originalEmail.to_email?.[0] || "";
            fromEmail = originalEmail.from_email;
        }

        if (!replyToEmail) {
            throw new ApiError({
                message: "Could not determine reply recipient",
                status: 400,
            });
        }

        // Get the mailbox details for the sender
        const { data: mailbox, error: mailboxError } = await supabase
            .from("mailboxes")
            .select("*")
            .eq("email", fromEmail)
            .eq("workspace_id", workspaceId)
            .single();

        if (mailboxError || !mailbox) {
            throw new ApiError({
                message: "Sender mailbox not found",
                status: 404,
            });
        }

        // Create the reply email record
        const replyEmailRecord: EmailInsert = {
            campaign_id: originalEmail.campaign_id,
            mailbox_id: mailbox.id,
            workspace_id: workspaceId,
            contact_id: originalEmail.contact_id,
            from_email: fromEmail,
            to_email: [replyToEmail],
            subject: body.subject.startsWith("Re:")
                ? body.subject
                : `Re: ${body.subject}`,
            body_html: `<p>${body.replyText.replace(/\n/g, "<br>")}</p>`,
            body_text: body.replyText,
            status: emailStatus.Values.Scheduled,
            has_attachments: false,
            sequence_number: (originalEmail.sequence_number || 0) + 1,
            send_at: new Date().toISOString(), // Send immediately
            parent_email_id: originalEmail.id,
        };

        // Insert the reply email
        await insertEmails([replyEmailRecord]);

        log.info("Email reply scheduled successfully", {
            originalEmailId: body.originalEmailId,
            replyToEmail,
            fromEmail,
            workspaceId,
        });

        return {
            message: "Reply has been scheduled and will be sent automatically!",
            success: true,
        };
    } catch (error) {
        log.error("Failed to schedule email reply", {
            error,
            originalEmailId: body.originalEmailId,
            workspaceId,
        });
        throw error;
    }
};
