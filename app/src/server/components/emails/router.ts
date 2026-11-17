import { z } from "zod";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";

// Unified schema that accepts array of mailbox IDs (single mailbox just passes array with one item)
const replaceMailboxesRequestSchema = z.object({
    removedMailboxIds: z.array(z.string()),
    replacementMailboxId: z.string(),
    campaignIds: z.array(z.string()),
});

export const emails = {
    // Bulk mailboxes endpoint (main endpoint)
    replaceMailboxes: {
        POST: route<typeof replaceMailboxesRequestSchema>(
            {
                auth: "required",
                roles: ["Owner", "Manager"],
                body: replaceMailboxesRequestSchema,
            },
            async ({ body, workspace }) => {
                return controller.replaceMailboxesInScheduledEmails({
                    removedMailboxIds: body.removedMailboxIds,
                    replacementMailboxId: body.replacementMailboxId,
                    campaignIds: body.campaignIds,
                    workspaceId: workspace.id,
                });
            },
        ),
    },
};
