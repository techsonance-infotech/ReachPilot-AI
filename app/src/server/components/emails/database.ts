import dayjs from "@/common/utils/dayjs";
import pg from "@/server/services/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import {
    EmailInsert,
    EmailRow,
    EmailSentiment,
    emailStatus,
} from "@reachpilot-ai/db";

export async function getLastSentEmailToContactInCampaign(
    contactId: string,
    campaignId: string,
): Promise<EmailRow | null> {
    try {
        const email = await pg<EmailRow>("emails")
            .where("contact_id", contactId)
            .where("campaign_id", campaignId)
            .where("status", emailStatus.Values.Sent)
            .orderBy("sent_at", "desc")
            .first();

        return email ?? null;
    } catch (error) {
        log.error("Failed to get last email for contact in campaign", {
            contactId,
            campaignId,
            error,
        });
        throw error;
    }
}

// TODO: Update to use pg
export async function updateEmailSentiment(
    emailId: string,
    sentiments: EmailSentiment | EmailSentiment[],
) {
    const supabase = createSupabaseServiceClient();

    log.debug("Updating email sentiment", {
        emailId,
        sentiments,
    });

    const { data, error: queryError } = await supabase
        .from("emails")
        .select("sentiments")
        .eq("id", emailId)
        .maybeSingle();

    if (queryError) {
        log.error("Error fetching email to update email sentiment", {
            error: queryError,
            emailId,
            sentiments,
        });
        throw queryError;
    }

    if (!data) {
        log.error("Couldn't find email to update email sentiment", {
            emailId,
            sentiments,
        });

        throw new Error("Couldn't find email to update email sentiment");
    }

    const updatedSentiments = Array.from(
        new Set([
            ...(data.sentiments || []),
            ...(Array.isArray(sentiments) ? sentiments : [sentiments]),
        ]),
    );
    const { error: updateError } = await supabase
        .from("emails")
        .update({
            sentiments: updatedSentiments,
            updated_at: dayjs().toISOString(),
        })
        .eq("id", emailId);

    if (updateError) {
        log.error("Error updating email sentiments", {
            error: updateError,
            emailId,
            sentiments,
        });
        throw updateError;
    }
}

export async function insertEmails(emails: EmailInsert[]) {
    try {
        return pg("emails").insert(emails);
    } catch (error) {
        log.error("Error inserting emails", {
            error,
            emails,
        });

        throw error;
    }
}
