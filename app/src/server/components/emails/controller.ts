import { createSupabaseServiceClient } from "@/server/services/supabase";
import { emailStatus } from "@reachpilot-ai/db";
import logger from "@/server/utils/log";

interface ReplaceMailboxesParams {
    removedMailboxIds: string[];
    replacementMailboxId: string;
    campaignIds: string[];
    workspaceId: string;
}

// Unified function that handles both single and multiple mailbox replacement
export async function replaceMailboxesInScheduledEmails({
    removedMailboxIds,
    replacementMailboxId,
    campaignIds,
    workspaceId,
}: ReplaceMailboxesParams) {
    const supabase = createSupabaseServiceClient();

    logger.info("Starting mailbox replacement in scheduled emails", {
        removedMailboxIds,
        replacementMailboxId,
        campaignIds,
        workspaceId,
    });

    // Update scheduled emails to use the replacement mailbox for any of the removed mailboxes
    const { data: updatedEmails, error: updateError } = await supabase
        .from("emails")
        .update({
            mailbox_id: replacementMailboxId,
            updated_at: new Date().toISOString(),
        })
        .in("mailbox_id", removedMailboxIds)
        .eq("status", emailStatus.Values.Scheduled)
        .eq("workspace_id", workspaceId)
        .in("campaign_id", campaignIds)
        .select("id");

    if (updateError) {
        logger.error("Failed to update emails with replacement mailbox", {
            error: updateError,
            removedMailboxIds,
            replacementMailboxId,
        });
        throw new Error(
            `Failed to update scheduled emails: ${updateError.message}`,
        );
    }

    const updatedEmailsCount = updatedEmails?.length || 0;

    logger.info("Successfully replaced mailboxes in scheduled emails", {
        removedMailboxIds,
        replacementMailboxId,
        updatedEmailsCount,
    });

    return {
        success: true,
        updatedEmailsCount,
        message: `Successfully reassigned ${updatedEmailsCount} scheduled emails to replacement mailbox`,
    };
}
