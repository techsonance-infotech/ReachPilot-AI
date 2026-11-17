import { updateEmailWarmupBody } from "@/common/models/api/mailboxes/warmup";
import {
    getMailbox,
    updateMailbox,
} from "@/server/components/mailboxes/database";
import {
    disconnectLeadwarmMailbox,
    updateLeadwarmMailbox,
} from "@/server/components/mailboxes/warmup/controller";
import { leadwarmClient } from "@/server/services/leadwarm";
import { route } from "@/server/utils/routes";
import { ApiError } from "@/common/models/api/ApiError";

export const GET = route<never, "id">(
    { auth: "required" },
    async function ({ workspace, params }) {
        const { id: mailboxId } = params;

        const mailbox = await getMailbox(workspace.id, mailboxId);
        if (!mailbox) {
            throw new ApiError({
                status: 404,
                message: "Mailbox not found",
            });
        }

        if (!mailbox.leadwarm_email_id) {
            return null;
        }

        const { data: leadwarmData } = await leadwarmClient.getEmail(
            mailbox.leadwarm_email_id,
        );

        return leadwarmData;
    },
);

export const POST = route<never, "id">(
    { auth: "required", roles: ["Owner", "Manager"] },
    async function () {
        throw new ApiError({
            status: 405,
            message: "Warmup is not available",
        });
    },
);

export const PATCH = route<typeof updateEmailWarmupBody, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: updateEmailWarmupBody,
    },
    async function ({ workspace, params, body }) {
        const { id: mailboxId } = params;

        const mailbox = await getMailbox(workspace.id, mailboxId);
        if (!mailbox) {
            throw new ApiError({
                status: 404,
                message: "Mailbox not found",
            });
        }

        const updateRes = await updateLeadwarmMailbox(mailbox, body);

        return updateRes;
    },
);

export const DELETE = route<never, "id">(
    { auth: "required", roles: ["Owner", "Manager"] },
    async function ({ workspace, params }) {
        const { id: mailboxId } = params;

        const mailbox = await getMailbox(workspace.id, mailboxId);
        if (!mailbox) {
            throw new ApiError({
                status: 404,
                message: "Mailbox not found",
            });
        }

        const disconnectRes = await disconnectLeadwarmMailbox(mailbox);

        // Remove the leadwarm email id from the mailbox
        await updateMailbox({
            id: mailboxId,
            workspace_id: workspace.id,
            leadwarm_email_id: null,
        });

        return disconnectRes;
    },
);
