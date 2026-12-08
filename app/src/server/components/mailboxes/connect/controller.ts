import { encrypt } from "@/server/utils/crypto";
import { testImapAuth, testSmtpAuth } from "@/server/services/mail";
import { WorkspaceRow, mailboxStatus } from "@reachpilot-ai/db";
import { ConnectMailboxBody } from "@/common/models/api/mailboxes/connect";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { getMailboxByEmail } from "@/server/components/mailboxes/database";
import { PostgresErrorCode } from "@/server/services/supabase/errors";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import logger from "@/server/utils/log";

export async function connectMailbox(
    workspace: WorkspaceRow,
    body: ConnectMailboxBody,
    mailboxIdParam: string | null,
) {
    await testSmtpAuth({
        host: body.smtpHost,
        port: body.smtpPort,
        secure: body.smtpPort === 465,
        user: body.smtpUsername ?? body.email,
        pass: body.smtpPassword,
    });
    await testImapAuth({
        host: body.imapHost,
        port: body.imapPort,
        secure: true,
        user: body.imapUsername ?? body.email,
        pass: body.imapPassword,
    });

    const encryptedPassword = encrypt(body.smtpPassword || body.imapPassword);
    const supabase = createSupabaseServiceClient();

    const existingMailbox = await getMailboxByEmail(
        workspace.id,
        body.email,
        true,
    );

    let mailboxId = mailboxIdParam;

    if (!mailboxId && existingMailbox && existingMailbox.deleted_at !== null) {
        mailboxId = existingMailbox.id;
    }

    if (!mailboxId) {
        const { error } = await supabase.from("mailboxes").insert({
            email: body.email,
            workspace_id: workspace.id,
            imap_host: body.imapHost,
            imap_port: body.imapPort,
            imap_username: body.email,
            imap_password: encryptedPassword,
            smtp_host: body.smtpHost,
            smtp_port: body.smtpPort,
            smtp_username: body.email,
            smtp_password: encryptedPassword,
            provider: body.provider,
            status: mailboxStatus.Values.Connected,
        });

        if (error) {
            if (error.code === PostgresErrorCode.UNIQUE_CONSTRAINT) {
                throw new ApiError({
                    status: HTTP_CODES.HTTP_ALREADY_EXISTS,
                    message:
                        "That email is already in use in your workspace or some other workspace. Please use a different email address",
                });
            }
            logger.error("Error inserting mailbox", {
                error,
                email: body.email,
                workspaceId: workspace.id,
            });
            throw new ApiError({
                status: HTTP_CODES.HTTP_SERVER_ERROR,
                message: "An error has occurred while connecting your mailbox",
            });
        }

        return { success: true };
    }

    const { error: updateError } = await supabase
        .from("mailboxes")
        .update({
            email: body.email,
            imap_host: body.imapHost,
            imap_port: body.imapPort,
            imap_username: body.email,
            imap_password: encryptedPassword,
            smtp_host: body.smtpHost,
            smtp_port: body.smtpPort,
            smtp_username: body.email,
            smtp_password: encryptedPassword,
            provider: body.provider,
            status: mailboxStatus.Values.Connected,
            error: null,
            consecutive_error_count: 0,
            deleted_at: null,
        })
        .eq("id", mailboxId);

    if (updateError) {
        logger.error("Error updating mailbox", {
            error: updateError,
            mailboxId,
            email: body.email,
            workspaceId: workspace.id,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "An error has occurred while connecting your mailbox",
        });
    }

    return { success: true };
}

export async function verifySmtp(body: ConnectMailboxBody) {
    await testSmtpAuth({
        host: body.smtpHost,
        port: body.smtpPort,
        secure: body.smtpPort === 465,
        user: body.smtpUsername ?? body.email,
        pass: body.smtpPassword,
    });
    return { success: true };
}

export async function verifyImap(body: ConnectMailboxBody) {
    await testImapAuth({
        host: body.imapHost,
        port: body.imapPort,
        secure: true,
        user: body.imapUsername ?? body.email,
        pass: body.imapPassword,
    });
    return { success: true };
}
