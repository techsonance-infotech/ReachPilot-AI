import { ApiError } from "@/common/models/api/ApiError";
import {
    updateEmailWarmupBody,
    UpdateEmailWarmupBody,
} from "@/common/models/api/mailboxes/warmup";
import { MailboxRow } from "@reachpilot-ai/db";
import {
    getLeadwarmEmailSettings,
    leadwarmClient,
} from "@/server/services/leadwarm";

export async function addMailboxToLeadwarm(mailbox: MailboxRow) {
    const leadwarmSettings = getLeadwarmEmailSettings(mailbox);
    if ("error" in leadwarmSettings) {
        throw new ApiError({
            status: 400,
            message: leadwarmSettings.error,
        });
    }

    const { data: leadwarmEmail } =
        await leadwarmClient.addEmail(leadwarmSettings);

    return leadwarmEmail;
}
export async function updateLeadwarmMailbox(
    mailbox: MailboxRow,
    body: UpdateEmailWarmupBody,
) {
    const leadwarmSettings = getLeadwarmEmailSettings(mailbox);

    if ("error" in leadwarmSettings) {
        throw new ApiError({
            status: 400,
            message: leadwarmSettings.error,
        });
    }

    const updateEmailWarmupbody = updateEmailWarmupBody.safeParse(body);

    if (updateEmailWarmupbody.error) {
        throw updateEmailWarmupbody.error;
    }

    if (mailbox.leadwarm_email_id) {
        await leadwarmClient.updateEmail(mailbox.leadwarm_email_id, {
            sending_active: updateEmailWarmupbody.data?.enabled,
        });

        return { enabled: updateEmailWarmupbody.data?.enabled };
    }
}

export async function disconnectLeadwarmMailbox(mailbox: MailboxRow) {
    if (mailbox.leadwarm_email_id) {
        await leadwarmClient.deleteEmail(mailbox.leadwarm_email_id);

        return { success: true };
    }
}
