import { route } from "@/server/utils/routes";
import * as db from "./database";
import { ApiError } from "@/common/models/api/ApiError";
import { leadwarmClient } from "@/server/services/leadwarm";
import logger from "@/server/utils/log";
import { mailboxStatsBody } from "@/common/models/api/mailboxes/stats";
import {
    getMailboxStats,
    updateMailboxEmailProxyId,
} from "@/server/components/mailboxes/controller";
import { getMailboxSummaryStats } from "./database";
import { mailboxUpdate } from "@reachpilot-ai/db";
import { paginationSearchParam } from "@/common/models/common";
import { z } from "zod";

const mailboxSearchParams = paginationSearchParam
    .extend({
        status: z.enum(["Connected", "Disconnected"]).optional(),
        warmup_status: z.enum(["warming", "not_warming"]).optional(),
        search: z.string().optional(),
        all: z.string().optional(),
    })
    .partial({
        page: true,
        page_size: true,
    });

export const GET = route(
    {
        auth: "required",
        searchParams: mailboxSearchParams,
    },
    async function ({ workspace, searchParams }) {
        // Type assertion for searchParams
        const params = searchParams as {
            page?: string;
            page_size?: string;
            status?: "Connected" | "Disconnected";
            warmup_status?: "warming" | "not_warming";
            search?: string;
            all?: string;
        };

        // Check if we should return all mailboxes (for Unibox component)
        if (params.all === "true") {
            const allMailboxes = await db.getAllMailboxes(workspace.id);
            return allMailboxes;
        }

        // Parse pagination parameters with defaults
        const page = parseInt(params.page || "1") || 1;
        const page_size = parseInt(params.page_size || "20") || 20;

        // Parse filter parameters
        const filters = {
            status: params.status,
            warmup_status: params.warmup_status,
            search: params.search,
        };

        const result = await db.getAllMailboxesPaginated(
            workspace.id,
            filters,
            { page, page_size },
        );

        return result;
    },
);

export const mailbox = {
    GET: route<never, "id">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            const { id: mailboxId } = params;

            const mailbox = await db.getMailbox(workspace.id, mailboxId);

            if (!mailbox) {
                throw new ApiError({
                    status: 404,
                    message: "Mailbox not found",
                });
            }

            return mailbox;
        },
    ),
    DELETE: route<never, "id">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
        },
        async function ({ workspace, params }) {
            const { id: mailboxId } = params;

            const mailbox = await db.getMailbox(workspace.id, mailboxId);

            if (!mailbox) {
                throw new ApiError({
                    status: 404,
                    message: "Mailbox not found",
                });
            }

            if (mailbox.leadwarm_email_id) {
                try {
                    await leadwarmClient.deleteEmail(mailbox.leadwarm_email_id);
                } catch (error) {
                    logger.warn("Failed to delete email from leadwarm", {
                        mailbox,
                        error,
                    });
                }
            }

            // Use the enhanced deletion function with reassignment logic
            return db.deleteMailboxWithReassignment(workspace.id, mailboxId);
        },
    ),
    DELETION_CONTEXT: route<never, "id">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            const { id: mailboxId } = params;

            const mailbox = await db.getMailbox(workspace.id, mailboxId);

            if (!mailbox) {
                throw new ApiError({
                    status: 404,
                    message: "Mailbox not found",
                });
            }

            // Get the deletion context for this mailbox
            const deletionContext = await db.getMailboxDeletionContext(
                workspace.id,
                mailboxId,
            );

            return deletionContext;
        },
    ),
    PATCH: route<typeof mailboxUpdate, "id">(
        { auth: "required", body: mailboxUpdate },
        async function ({ workspace, params, body }) {
            const { id: mailboxId } = params;

            const mailbox = await db.getMailbox(workspace.id, mailboxId);

            if (!mailbox) {
                throw new ApiError({
                    status: 404,
                    message: "Mailbox not found",
                });
            }

            const updatedMailbox = await updateMailboxEmailProxyId(
                mailboxId,
                body.email_proxy_id || null,
                workspace.id,
            );
            return updatedMailbox;
        },
    ),
};

export const stats = {
    POST: route(
        {
            body: mailboxStatsBody,
            auth: "required",
        },
        async function ({ workspace, body }) {
            const mailboxStats = await getMailboxStats(workspace, body);
            return {
                data: mailboxStats,
            };
        },
    ),
};

export const summary = {
    GET: route(
        {
            auth: "required",
        },
        async function ({ workspace }) {
            const summaryStats = await getMailboxSummaryStats(workspace.id);
            return summaryStats;
        },
    ),
};

export const campaignMailbox = {
    GET: route({ auth: "required" }, async function ({ workspace }) {
        const mailboxesDetails = await db.getAllMailboxesAssociatedToCampaigns(
            workspace.id,
        );
        return mailboxesDetails;
    }),
};

export const bulkDeletionContext = {
    POST: route(
        {
            auth: "required",
            body: z.object({
                mailboxIds: z.array(z.string()),
            }),
        },
        async function ({ body }) {
            const { mailboxIds } = body;
            const deletionContexts =
                await db.getBulkMailboxDeletionContext(mailboxIds);
            return deletionContexts;
        },
    ),
};

export const bulkDelete = {
    POST: route(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: z.object({
                mailboxIds: z.array(z.string()),
            }),
        },
        async function ({ workspace, body }) {
            const { mailboxIds } = body;

            // First, verify all mailboxes exist and belong to the workspace
            const mailboxes = await Promise.all(
                mailboxIds.map((id) => db.getMailbox(workspace.id, id)),
            );

            const notFoundMailboxes = mailboxes
                .map((mailbox, index) => ({ mailbox, index }))
                .filter(({ mailbox }) => !mailbox)
                .map(({ index }) => mailboxIds[index]);

            if (notFoundMailboxes.length > 0) {
                throw new ApiError({
                    status: 404,
                    message: `Mailboxes not found: ${notFoundMailboxes.join(", ")}`,
                });
            }

            // Get bulk deletion context to verify all can be deleted
            const deletionContexts =
                await db.getBulkMailboxDeletionContext(mailboxIds);

            const cannotDeleteMailboxes = mailboxIds.filter(
                (id) => !deletionContexts[id]?.canDeleteImmediately,
            );

            if (cannotDeleteMailboxes.length > 0) {
                throw new ApiError({
                    status: 400,
                    message: `Cannot delete mailboxes with active campaigns: ${cannotDeleteMailboxes.join(", ")}`,
                });
            }

            // Delete from leadwarm for all mailboxes that have leadwarm_email_id
            const mailboxesToDelete = await Promise.all(
                mailboxIds.map((id) => db.getMailbox(workspace.id, id)),
            );

            await Promise.allSettled(
                mailboxesToDelete.map(async (mailbox) => {
                    if (mailbox?.leadwarm_email_id) {
                        try {
                            await leadwarmClient.deleteEmail(
                                mailbox.leadwarm_email_id,
                            );
                        } catch (error) {
                            logger.warn(
                                "Failed to delete email from leadwarm",
                                {
                                    mailbox,
                                    error,
                                },
                            );
                        }
                    }
                }),
            );

            // Perform bulk delete
            return await db.bulkDeleteMailboxes(workspace.id, mailboxIds);
        },
    ),
};

export const bulkAssignPersona = {
    POST: route(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: z.object({
                mailboxIds: z.array(z.string()),
                personaId: z.string(),
            }),
        },
        async function ({ workspace, body }) {
            const { mailboxIds, personaId } = body;

            return await db.bulkAssignPersonaToMailboxes(
                workspace.id,
                mailboxIds,
                personaId,
            );
        },
    ),
};

export const bulkAssignIp = {
    POST: route(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: z.object({
                assignments: z.array(
                    z.object({
                        mailboxId: z.string(),
                        emailProxyId: z.string(),
                    }),
                ),
            }),
        },
        async function ({ workspace, body }) {
            const { assignments } = body;

            return await db.bulkAssignIpToMailboxes(workspace.id, assignments);
        },
    ),
};
