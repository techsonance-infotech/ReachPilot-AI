import {
    MailboxRow,
    MailboxUpdate,
    campaignStatus,
    CampaignStatus,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import logger from "@/server/utils/log";
import dayjs from "@/common/utils/dayjs";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";

export async function getAllMailboxes(
    workspaceId: string,
    includeDeleted: boolean = false,
) {
    const supabase = createSupabaseServiceClient();

    const query = supabase
        .from("mailboxes")
        .select("*")
        .eq("workspace_id", workspaceId);

    if (!includeDeleted) {
        query.is("deleted_at", null);
    }

    const { data, error } = await query;

    if (error) {
        logger.error("Error getting all mailboxes", {
            error,
            workspaceId,
        });
        throw error;
    }

    return data;
}

export interface MailboxFilters {
    status?: "Connected" | "Disconnected";
    warmup_status?: "warming" | "not_warming";
    search?: string;
}

export interface MailboxPaginationOptions {
    page: number;
    page_size: number;
}

export interface PaginatedMailboxesResult {
    data: MailboxRow[];
    total: number;
    page: number;
    page_size: number;
    total_pages: number;
}

export async function getAllMailboxesPaginated(
    workspaceId: string,
    filters: MailboxFilters = {},
    pagination: MailboxPaginationOptions = { page: 1, page_size: 20 },
    includeDeleted: boolean = false,
): Promise<PaginatedMailboxesResult> {
    const supabase = createSupabaseServiceClient();

    // First, get the total count with filters
    const countQuery = supabase
        .from("mailboxes")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId);

    if (!includeDeleted) {
        countQuery.is("deleted_at", null);
    }

    // Apply filters to count query
    if (filters.status) {
        countQuery.eq("status", filters.status);
    }

    if (filters.search) {
        countQuery.ilike("email", `%${filters.search}%`);
    }

    const { count, error: countError } = await countQuery;

    if (countError) {
        logger.error("Error getting mailbox count", {
            error: countError,
            workspaceId,
        });
        throw countError;
    }

    // Now get the paginated data
    const dataQuery = supabase
        .from("mailboxes")
        .select("*")
        .eq("workspace_id", workspaceId);

    if (!includeDeleted) {
        dataQuery.is("deleted_at", null);
    }

    // Apply filters
    if (filters.status) {
        dataQuery.eq("status", filters.status);
    }

    if (filters.search) {
        dataQuery.ilike("email", `%${filters.search}%`);
    }

    // Apply warmup status filter if specified
    if (filters.warmup_status === "warming") {
        dataQuery.not("leadwarm_email_id", "is", null);
    } else if (filters.warmup_status === "not_warming") {
        dataQuery.is("leadwarm_email_id", null);
    }

    // Apply pagination
    const from = (pagination.page - 1) * pagination.page_size;
    const to = from + pagination.page_size - 1;
    dataQuery.range(from, to);

    // Order by created_at desc
    dataQuery.order("created_at", { ascending: false });

    const { data, error } = await dataQuery;

    if (error) {
        logger.error("Error getting paginated mailboxes", {
            error,
            workspaceId,
        });
        throw error;
    }

    const total = count || 0;
    const total_pages = Math.ceil(total / pagination.page_size);

    return {
        data: data || [],
        total,
        page: pagination.page,
        page_size: pagination.page_size,
        total_pages,
    };
}

export interface MailboxSummaryStats {
    total: number;
    connected: number;
    disconnected: number;
    warming: number;
}

export async function getMailboxSummaryStats(
    workspaceId: string,
): Promise<MailboxSummaryStats> {
    const supabase = createSupabaseServiceClient();

    // Get counts using SQL aggregation for better performance
    const { data, error } = await supabase
        .from("mailboxes")
        .select("status, leadwarm_email_id")
        .eq("workspace_id", workspaceId)
        .is("deleted_at", null);

    if (error) {
        logger.error("Error getting mailbox summary stats", {
            error,
            workspaceId,
        });
        throw error;
    }

    if (!data) {
        return {
            total: 0,
            connected: 0,
            disconnected: 0,
            warming: 0,
        };
    }

    const stats = data.reduce(
        (acc, mailbox) => {
            acc.total++;

            if (mailbox.status === "Connected") {
                acc.connected++;
            } else if (mailbox.status === "Disconnected") {
                acc.disconnected++;
            }

            if (mailbox.leadwarm_email_id) {
                acc.warming++;
            }

            return acc;
        },
        {
            total: 0,
            connected: 0,
            disconnected: 0,
            warming: 0,
        } as MailboxSummaryStats,
    );

    return stats;
}

export async function getMailbox(
    workspaceId: string,
    mailboxId: string,
    includeDeleted: boolean = false,
): Promise<MailboxRow | null> {
    const supabase = createSupabaseServiceClient();

    const query = supabase
        .from("mailboxes")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", mailboxId);

    if (!includeDeleted) {
        query.is("deleted_at", null);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
        logger.error("Error getting mailbox", {
            error,
            workspaceId,
            mailboxId,
        });
        throw error;
    }

    return data;
}

export async function getMailboxByEmail(
    workspaceId: string,
    email: string,
    includeDeleted: boolean = false,
) {
    const supabase = createSupabaseServiceClient();

    const query = supabase
        .from("mailboxes")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("email", email);

    if (!includeDeleted) {
        query.is("deleted_at", null);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
        logger.error("Error getting mailbox by email", {
            error,
            workspaceId,
            email,
        });

        throw error;
    }

    return data;
}

export async function updateMailbox(
    mailbox: MailboxUpdate & { id: string; workspace_id: string },
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("mailboxes")
        .update(mailbox)
        .eq("id", mailbox.id)
        .eq("workspace_id", mailbox.workspace_id)
        .select()
        .single();

    if (error) {
        logger.error("Error updating mailbox", {
            error,
            mailbox,
        });
        throw error;
    }

    return data;
}

export async function deleteMailbox(workspaceId: string, mailboxId: string) {
    const supabase = createSupabaseServiceClient();

    const { error: mailboxSellerPersonasError } = await supabase
        .from("mailbox_seller_personas")
        .delete()
        .eq("mailbox_id", mailboxId);

    if (mailboxSellerPersonasError) {
        logger.error("Error detaching mailbox from seller personas", {
            error: mailboxSellerPersonasError,
            workspaceId,
            mailboxId,
        });
        throw mailboxSellerPersonasError;
    }

    return updateMailbox({
        id: mailboxId,
        workspace_id: workspaceId,
        deleted_at: dayjs().toISOString(),
        leadwarm_email_id: null, // Remove the leadwarm email id from the mailbox
    });
}

export async function getAllMailboxesAssociatedToCampaigns(
    workspaceId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_seller_personas")
        .select(
            `
            seller_persona_id,
            campaigns(id, name),
            seller_personas(
                id,
                mailboxes(id),
                company_name
            )
        `,
        )
        .is("seller_personas.mailboxes.deleted_at", null)
        .eq("seller_personas.workspace_id", workspaceId);

    if (error) {
        logger.error("Error getting all mailboxes associated to campaigns", {
            error,
            workspaceId,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message:
                "An error has occurred while getting all mailboxes associated to campaigns",
        });
    }

    const campaignsWithMultipleMailboxes =
        await getCampaignsWithMultipleMailboxes(workspaceId);

    const mailboxesAssociatedToCampaigns = data.flatMap((entry) => {
        const { seller_personas, campaigns: campaign } = entry;
        const name = seller_personas?.company_name;
        const campaignName = campaign.name;

        return seller_personas?.mailboxes.map((mailbox) => ({
            sellerPersonaId: seller_personas.id,
            mailboxId: mailbox.id,
            sellerPersonaCompanyName: name,
            campaignName: campaignName,
            campaignId: campaign.id,
            isMultipleMailbox: campaignsWithMultipleMailboxes.includes(
                campaign.id,
            ),
        }));
    });

    return mailboxesAssociatedToCampaigns;
}

export async function getCampaignsWithMultipleMailboxes(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_seller_personas")
        .select(
            `
            campaign_id:campaigns(id),
            seller_personas!inner(
                id,
                mailboxes:mailbox_seller_personas!inner(
                    mailbox_id:mailboxes(id)
                )
            )
        `,
        )
        .eq("seller_personas.workspace_id", workspaceId);

    if (error) {
        throw error;
    }

    const campaignMailboxMap = new Map<string, Set<string>>();

    data?.forEach((entry) => {
        const campaignId = entry.campaign_id?.id;
        const sellerPersonas = entry.seller_personas;

        if (campaignId && sellerPersonas?.mailboxes) {
            if (!campaignMailboxMap.has(campaignId)) {
                campaignMailboxMap.set(campaignId, new Set());
            }

            sellerPersonas.mailboxes.forEach((mailbox) => {
                campaignMailboxMap
                    .get(campaignId)
                    ?.add(mailbox.mailbox_id?.id || "");
            });
        }
    });

    const campaignsWithMultipleMailboxes = Array.from(
        campaignMailboxMap.entries(),
    )
        .filter(([_, mailboxIds]) => mailboxIds.size > 1)
        .map(([campaignId]) => campaignId);

    return campaignsWithMultipleMailboxes;
}

// Types for the new deletion context functionality
export interface SellerPersonaMailboxInfo {
    sellerPersonaId: string;
    sellerPersonaName: string;
    currentMailboxes: string[];
    remainingMailboxes: string[];
    hasValidReassignmentTargets: boolean;
}

export interface CampaignDeletionInfo {
    campaignId: string;
    campaignName: string;
    status: CampaignStatus;
    affectedSellerPersonas: SellerPersonaMailboxInfo[];
}

export interface MailboxDeletionContext {
    canDeleteImmediately: boolean;
    requiresPausingCampaigns: boolean;
    requiresEmailReassignment: boolean;
    affectedCampaigns: CampaignDeletionInfo[];
    totalRunningCampaigns: number;
    totalAffectedCampaigns: number;
}

/**
 * Get all seller personas associated with a specific mailbox ID
 */
export async function getSellerPersonasByMailboxId(
    workspaceId: string,
    mailboxId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("mailbox_seller_personas")
        .select(
            `
            seller_persona_id,
            seller_personas!inner(
                id,
                company_name,
                workspace_id,
                mailboxes!inner(
                    id,
                    email,
                    deleted_at
                )
            )
        `,
        )
        .eq("mailbox_id", mailboxId)
        .eq("seller_personas.workspace_id", workspaceId)
        .is("seller_personas.mailboxes.deleted_at", null);

    if (error) {
        logger.error("Error getting seller personas by mailbox ID", {
            error,
            workspaceId,
            mailboxId,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to get seller personas for mailbox",
        });
    }

    return data;
}

/**
 * Get campaigns associated with seller personas that use a specific mailbox
 */
export async function getCampaignsBySellerPersonas(
    workspaceId: string,
    sellerPersonaIds: string[],
) {
    if (sellerPersonaIds.length === 0) {
        return [];
    }

    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_seller_personas")
        .select(
            `
            campaign_id,
            seller_persona_id,
            campaigns!inner(
                id,
                name,
                status,
                workspace_id
            )
        `,
        )
        .eq("campaigns.workspace_id", workspaceId)
        .in("seller_persona_id", sellerPersonaIds);

    if (error) {
        logger.error("Error getting campaigns by seller personas", {
            error,
            workspaceId,
            sellerPersonaIds,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to get campaigns for seller personas",
        });
    }

    return data;
}

/**
 * Get bulk deletion context for multiple mailboxes at once
 */
export async function getBulkMailboxDeletionContext(
    mailboxIds: string[],
): Promise<Record<string, { canDeleteImmediately: boolean }>> {
    if (mailboxIds.length === 0) {
        return {};
    }

    const supabase = createSupabaseServiceClient();

    // Get all seller personas associated with any of the mailboxes
    const { data: sellerPersonaData, error } = await supabase
        .from("mailbox_seller_personas")
        .select(
            `
            seller_persona_id,
            mailbox_id
        `,
        )
        .in("mailbox_id", mailboxIds);

    if (error) {
        throw new Error(
            `Failed to fetch seller persona data: ${error.message}`,
        );
    }

    // Group by mailbox_id to see which mailboxes have seller personas
    const mailboxesWithSellerPersonas = new Set(
        sellerPersonaData?.map((item) => item.mailbox_id) || [],
    );

    // Create result object
    const result: Record<string, { canDeleteImmediately: boolean }> = {};

    for (const mailboxId of mailboxIds) {
        // If mailbox has no seller personas, it can be deleted immediately
        result[mailboxId] = {
            canDeleteImmediately: !mailboxesWithSellerPersonas.has(mailboxId),
        };
    }

    return result;
}

/**
 * Get comprehensive mailbox deletion context including impact analysis
 */
export async function getMailboxDeletionContext(
    workspaceId: string,
    mailboxId: string,
): Promise<MailboxDeletionContext> {
    try {
        // Step 1: Get all seller personas that use this mailbox
        const sellerPersonaData = await getSellerPersonasByMailboxId(
            workspaceId,
            mailboxId,
        );

        if (sellerPersonaData.length === 0) {
            // No seller personas use this mailbox - safe to delete immediately
            return {
                canDeleteImmediately: true,
                requiresPausingCampaigns: false,
                requiresEmailReassignment: false,
                affectedCampaigns: [],
                totalRunningCampaigns: 0,
                totalAffectedCampaigns: 0,
            };
        }

        // Step 2: Extract seller persona IDs and build mailbox mapping
        const sellerPersonaIds = sellerPersonaData.map(
            (item) => item.seller_persona_id,
        );

        // Group mailboxes by seller persona
        const sellerPersonaMailboxMap = new Map<string, string[]>();
        sellerPersonaData.forEach((item) => {
            const personaId = item.seller_persona_id;
            const mailboxes = item.seller_personas?.mailboxes || [];

            if (!sellerPersonaMailboxMap.has(personaId)) {
                sellerPersonaMailboxMap.set(personaId, []);
            }

            mailboxes.forEach((mailbox) => {
                if (mailbox.id) {
                    sellerPersonaMailboxMap.get(personaId)?.push(mailbox.id);
                }
            });
        });

        // Step 3: Get campaigns associated with these seller personas
        const campaignData = await getCampaignsBySellerPersonas(
            workspaceId,
            sellerPersonaIds,
        );

        if (campaignData.length === 0) {
            // Seller personas exist but no campaigns - safe to delete immediately
            return {
                canDeleteImmediately: true,
                requiresPausingCampaigns: false,
                requiresEmailReassignment: false,
                affectedCampaigns: [],
                totalRunningCampaigns: 0,
                totalAffectedCampaigns: 0,
            };
        }

        // Step 4: Group campaigns by campaign ID and analyze each
        const campaignMap = new Map<string, CampaignDeletionInfo>();

        campaignData.forEach((item) => {
            const campaignId = item.campaign_id;
            const campaign = item.campaigns;
            const sellerPersonaId = item.seller_persona_id;

            if (!campaignId || !campaign || !sellerPersonaId) {
                return;
            }

            // Initialize campaign if not exists
            if (!campaignMap.has(campaignId)) {
                campaignMap.set(campaignId, {
                    campaignId,
                    campaignName: campaign.name,
                    status: campaign.status as CampaignStatus,
                    affectedSellerPersonas: [],
                });
            }

            const campaignInfo = campaignMap.get(campaignId)!;

            // Find the seller persona data
            const sellerPersonaInfo = sellerPersonaData.find(
                (sp) => sp.seller_persona_id === sellerPersonaId,
            );

            if (sellerPersonaInfo) {
                const currentMailboxes =
                    sellerPersonaMailboxMap.get(sellerPersonaId) || [];
                const remainingMailboxes = currentMailboxes.filter(
                    (id) => id !== mailboxId,
                );

                campaignInfo.affectedSellerPersonas.push({
                    sellerPersonaId,
                    sellerPersonaName:
                        sellerPersonaInfo.seller_personas?.company_name ||
                        "Unknown",
                    currentMailboxes,
                    remainingMailboxes,
                    hasValidReassignmentTargets: remainingMailboxes.length > 0,
                });
            }
        });

        const affectedCampaigns = Array.from(campaignMap.values());
        const runningCampaigns = affectedCampaigns.filter(
            (campaign) => campaign.status === campaignStatus.Values.Running,
        );

        // Step 5: Determine deletion requirements
        const requiresEmailReassignment = affectedCampaigns.some((campaign) =>
            campaign.affectedSellerPersonas.some(
                (persona) => persona.hasValidReassignmentTargets,
            ),
        );

        const requiresPausingCampaigns = runningCampaigns.some((campaign) =>
            campaign.affectedSellerPersonas.some(
                (persona) => !persona.hasValidReassignmentTargets,
            ),
        );

        const canDeleteImmediately =
            runningCampaigns.length === 0 ||
            (requiresEmailReassignment && !requiresPausingCampaigns);

        return {
            canDeleteImmediately,
            requiresPausingCampaigns,
            requiresEmailReassignment,
            affectedCampaigns,
            totalRunningCampaigns: runningCampaigns.length,
            totalAffectedCampaigns: affectedCampaigns.length,
        };
    } catch (error) {
        logger.error("Error getting mailbox deletion context", {
            error,
            workspaceId,
            mailboxId,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to analyze mailbox deletion impact",
        });
    }
}

/**
 * Enhanced mailbox deletion with email reassignment and campaign management
 */
export async function deleteMailboxWithReassignment(
    workspaceId: string,
    mailboxId: string,
): Promise<void> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info("Starting enhanced mailbox deletion with reassignment", {
            workspaceId,
            mailboxId,
        });

        // Step 1: Get deletion context to understand the impact
        const deletionContext = await getMailboxDeletionContext(
            workspaceId,
            mailboxId,
        );

        // Step 2: Handle email reassignment and campaign pausing
        for (const campaign of deletionContext.affectedCampaigns) {
            for (const sellerPersona of campaign.affectedSellerPersonas) {
                if (sellerPersona.hasValidReassignmentTargets) {
                    // Reassign emails to another mailbox within the same seller persona
                    await reassignScheduledEmailsForCampaignPersona(
                        workspaceId,
                        campaign.campaignId,
                        sellerPersona.sellerPersonaId,
                        mailboxId,
                        sellerPersona.remainingMailboxes[0], // Use first available mailbox
                    );

                    logger.info(
                        "Emails reassigned for campaign and seller persona",
                        {
                            campaignId: campaign.campaignId,
                            sellerPersonaId: sellerPersona.sellerPersonaId,
                            fromMailboxId: mailboxId,
                            toMailboxId: sellerPersona.remainingMailboxes[0],
                        },
                    );
                } else if (campaign.status === campaignStatus.Values.Running) {
                    // Pause the campaign if it's running and has no replacement mailboxes
                    await pauseCampaignForMailboxRemoval(
                        campaign.campaignId,
                        `Last mailbox removed from sender persona ${sellerPersona.sellerPersonaName}`,
                    );

                    logger.info("Campaign paused due to mailbox removal", {
                        campaignId: campaign.campaignId,
                        sellerPersonaName: sellerPersona.sellerPersonaName,
                    });
                }
            }
        }

        // Step 3: Remove mailbox associations from seller personas
        const { error: detachError } = await supabase
            .from("mailbox_seller_personas")
            .delete()
            .eq("mailbox_id", mailboxId);

        if (detachError) {
            logger.error("Error detaching mailbox from seller personas", {
                error: detachError,
                workspaceId,
                mailboxId,
            });
            throw detachError;
        }

        // Step 4: Soft delete the mailbox
        const { error: deleteError } = await supabase
            .from("mailboxes")
            .update({
                deleted_at: dayjs().toISOString(),
                leadwarm_email_id: null, // Remove the leadwarm email id
                updated_at: dayjs().toISOString(),
            })
            .eq("id", mailboxId)
            .eq("workspace_id", workspaceId);

        if (deleteError) {
            logger.error("Error soft deleting mailbox", {
                error: deleteError,
                workspaceId,
                mailboxId,
            });
            throw deleteError;
        }

        logger.info("Successfully deleted mailbox with reassignment", {
            workspaceId,
            mailboxId,
            affectedCampaigns: deletionContext.affectedCampaigns.length,
            totalRunningCampaigns: deletionContext.totalRunningCampaigns,
        });
    } catch (error) {
        logger.error("Failed to delete mailbox with reassignment", {
            error,
            workspaceId,
            mailboxId,
        });
        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message:
                "Failed to delete mailbox with proper reassignment handling",
        });
    }
}

export async function bulkDeleteMailboxes(
    workspaceId: string,
    mailboxIds: string[],
): Promise<{
    successful: number;
    failed: number;
    deletedMailboxIds: string[];
}> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info("Starting bulk mailbox deletion", {
            workspaceId,
            mailboxIds,
        });

        // Verify all mailboxes exist and belong to the workspace
        const mailboxes = await Promise.all(
            mailboxIds.map((id) => getMailbox(workspaceId, id)),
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

        // Perform bulk soft delete
        const { error: deleteError, data } = await supabase
            .from("mailboxes")
            .update({
                deleted_at: dayjs().toISOString(),
                leadwarm_email_id: null, // Remove the leadwarm email id
                updated_at: dayjs().toISOString(),
            })
            .in("id", mailboxIds)
            .eq("workspace_id", workspaceId)
            .select("id");

        if (deleteError) {
            logger.error("Error bulk soft deleting mailboxes", {
                error: deleteError,
                workspaceId,
                mailboxIds,
            });
            throw new ApiError({
                status: 500,
                message: "Failed to delete mailboxes",
            });
        }

        const successful = data?.length || 0;
        const failed = mailboxIds.length - successful;

        logger.info("Successfully completed bulk mailbox deletion", {
            workspaceId,
            successful,
            failed,
            deletedMailboxIds: mailboxIds,
        });

        return {
            successful,
            failed,
            deletedMailboxIds: mailboxIds,
        };
    } catch (error) {
        logger.error("Error in bulk mailbox deletion", {
            workspaceId,
            mailboxIds,
            error: error instanceof Error ? error.message : String(error),
        });

        if (error instanceof ApiError) {
            throw error;
        }

        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to delete mailboxes",
        });
    }
}

/**
 * Reassign scheduled emails for a specific campaign and seller persona combination
 */
export async function reassignScheduledEmailsForCampaignPersona(
    workspaceId: string,
    campaignId: string,
    sellerPersonaId: string,
    fromMailboxId: string,
    toMailboxId: string,
): Promise<void> {
    const supabase = createSupabaseServiceClient();

    logger.info("Reassigning scheduled emails for campaign-persona pair", {
        workspaceId,
        campaignId,
        sellerPersonaId,
        fromMailboxId,
        toMailboxId,
    });

    // Get the campaign to ensure it belongs to the workspace
    const { data: campaign, error: campaignError } = await supabase
        .from("campaigns")
        .select("id")
        .eq("id", campaignId)
        .eq("workspace_id", workspaceId)
        .single();

    if (campaignError || !campaign) {
        throw new Error(`Campaign not found: ${campaignId}`);
    }

    // Verify the seller persona belongs to this campaign
    const { data: campaignPersona, error: campaignPersonaError } =
        await supabase
            .from("campaign_seller_personas")
            .select("campaign_id")
            .eq("campaign_id", campaignId)
            .eq("seller_persona_id", sellerPersonaId)
            .single();

    if (campaignPersonaError || !campaignPersona) {
        throw new Error(
            `Seller persona ${sellerPersonaId} not associated with campaign ${campaignId}`,
        );
    }

    // Verify the target mailbox belongs to the same seller persona
    const { data: targetMailboxPersona, error: targetError } = await supabase
        .from("mailbox_seller_personas")
        .select("seller_persona_id")
        .eq("mailbox_id", toMailboxId)
        .eq("seller_persona_id", sellerPersonaId)
        .single();

    if (targetError || !targetMailboxPersona) {
        throw new Error(
            `Target mailbox ${toMailboxId} does not belong to seller persona ${sellerPersonaId}`,
        );
    }

    // Update scheduled emails from the source mailbox to the target mailbox
    // Only for this specific campaign and ensuring workspace isolation
    const { data: updatedEmails, error: updateError } = await supabase
        .from("emails")
        .update({
            mailbox_id: toMailboxId,
            updated_at: dayjs().toISOString(),
        })
        .eq("mailbox_id", fromMailboxId)
        .eq("campaign_id", campaignId)
        .eq("workspace_id", workspaceId)
        .eq("status", "Scheduled") // Only reassign scheduled emails
        .select("id");

    if (updateError) {
        logger.error("Failed to reassign scheduled emails", {
            error: updateError,
            campaignId,
            sellerPersonaId,
            fromMailboxId,
            toMailboxId,
        });
        throw new Error(
            `Failed to reassign scheduled emails: ${updateError.message}`,
        );
    }

    logger.info("Successfully reassigned scheduled emails", {
        campaignId,
        sellerPersonaId,
        fromMailboxId,
        toMailboxId,
        updatedEmailCount: updatedEmails?.length || 0,
    });
}

/**
 * Pause a campaign due to mailbox removal
 */
export async function pauseCampaignForMailboxRemoval(
    campaignId: string,
    pauseReason: string,
): Promise<void> {
    const supabase = createSupabaseServiceClient();

    logger.info("Pausing campaign for mailbox removal", {
        campaignId,
        pauseReason,
    });

    const { error } = await supabase
        .from("campaigns")
        .update({
            status: campaignStatus.Values.Paused,
            pause_reason: pauseReason,
            updated_at: dayjs().toISOString(),
        })
        .eq("id", campaignId);

    if (error) {
        logger.error("Failed to pause campaign", {
            error,
            campaignId,
            pauseReason,
        });
        throw new Error(`Failed to pause campaign: ${error.message}`);
    }

    logger.info("Successfully paused campaign", {
        campaignId,
        pauseReason,
    });
}

export async function bulkAssignPersonaToMailboxes(
    workspaceId: string,
    mailboxIds: string[],
    personaId: string,
): Promise<{
    successful: number;
    failed: number;
    assignedMailboxIds: string[];
    alreadyAssigned: number;
    personaName: string;
}> {
    const supabase = createSupabaseServiceClient();

    try {
        logger.info("Starting bulk persona assignment", {
            workspaceId,
            mailboxIds,
            personaId,
        });

        // First, verify the persona exists and belongs to the workspace
        const { data: persona, error: personaError } = await supabase
            .from("seller_personas")
            .select("id, name")
            .eq("id", personaId)
            .eq("workspace_id", workspaceId)
            .single();

        if (personaError || !persona) {
            throw new ApiError({
                status: 404,
                message: "Seller persona not found",
            });
        }

        // Verify all mailboxes exist and belong to the workspace
        const mailboxes = await Promise.all(
            mailboxIds.map((id) => getMailbox(workspaceId, id)),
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

        // Check which mailboxes are already assigned to this persona
        const { data: existingAssignments, error: existingError } =
            await supabase
                .from("mailbox_seller_personas")
                .select("mailbox_id")
                .in("mailbox_id", mailboxIds)
                .eq("seller_persona_id", personaId);

        if (existingError) {
            throw new ApiError({
                status: 500,
                message: "Failed to check existing assignments",
            });
        }

        const alreadyAssignedIds =
            existingAssignments?.map(
                (a: { mailbox_id: string }) => a.mailbox_id,
            ) || [];
        const newAssignments = mailboxIds.filter(
            (id) => !alreadyAssignedIds.includes(id),
        );

        if (newAssignments.length === 0) {
            throw new ApiError({
                status: 400,
                message:
                    "All selected mailboxes are already assigned to this persona",
            });
        }

        // Create new assignments
        const results = await Promise.allSettled(
            newAssignments.map(async (mailboxId) => {
                const { error } = await supabase
                    .from("mailbox_seller_personas")
                    .insert({
                        mailbox_id: mailboxId,
                        seller_persona_id: personaId,
                    });

                if (error) {
                    throw new Error(
                        `Failed to assign mailbox ${mailboxId}: ${error.message}`,
                    );
                }

                return mailboxId;
            }),
        );

        const successful = results.filter(
            (r) => r.status === "fulfilled",
        ).length;
        const failed = results.filter((r) => r.status === "rejected").length;

        if (failed > 0) {
            const failedIds = results
                .map((result, index) => ({ result, index }))
                .filter(({ result }) => result.status === "rejected")
                .map(({ index }) => newAssignments[index]);

            throw new ApiError({
                status: 500,
                message: `Failed to assign ${failed} mailbox(es): ${failedIds.join(", ")}`,
            });
        }

        logger.info("Successfully completed bulk persona assignment", {
            workspaceId,
            personaId,
            personaName: persona.name,
            successful,
            failed,
            assignedMailboxIds: newAssignments,
            alreadyAssigned: alreadyAssignedIds.length,
        });

        return {
            successful,
            failed: 0,
            assignedMailboxIds: newAssignments,
            alreadyAssigned: alreadyAssignedIds.length,
            personaName: persona.name,
        };
    } catch (error) {
        logger.error("Error in bulk persona assignment", {
            workspaceId,
            mailboxIds,
            personaId,
            error: error instanceof Error ? error.message : String(error),
        });

        if (error instanceof ApiError) {
            throw error;
        }

        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVER_ERROR,
            message: "Failed to assign persona to mailboxes",
        });
    }
}

export async function bulkAssignIpToMailboxes(
    workspaceId: string,
    assignments: Array<{
        mailboxId: string;
        emailProxyId: string;
    }>,
): Promise<{
    successful: number;
    failed: number;
    assignedMailboxIds: string[];
}> {
    const supabase = createSupabaseServiceClient();

    // First, verify all mailboxes exist and belong to the workspace
    const mailboxIds = assignments.map((a) => a.mailboxId);
    const { data: existingMailboxes, error: fetchMailboxesError } =
        await supabase
            .from("mailboxes")
            .select("id")
            .eq("workspace_id", workspaceId)
            .in("id", mailboxIds)
            .is("deleted_at", null);

    if (fetchMailboxesError) {
        logger.error("Error fetching mailboxes for bulk IP assignment", {
            error: fetchMailboxesError,
            workspaceId,
            mailboxIds,
        });
        throw fetchMailboxesError;
    }

    const existingMailboxIds = existingMailboxes?.map((mb) => mb.id) || [];
    const validAssignments = assignments.filter((a) =>
        existingMailboxIds.includes(a.mailboxId),
    );

    if (validAssignments.length === 0) {
        return {
            successful: 0,
            failed: assignments.length,
            assignedMailboxIds: [],
        };
    }

    // Verify all email proxies exist and belong to the workspace
    const emailProxyIds = [
        ...new Set(validAssignments.map((a) => a.emailProxyId)),
    ];
    const { data: existingEmailProxies, error: fetchProxiesError } =
        await supabase
            .from("email_proxies")
            .select("id")
            .eq("workspace_id", workspaceId)
            .in("id", emailProxyIds);

    if (fetchProxiesError) {
        logger.error("Error fetching email proxies for bulk IP assignment", {
            error: fetchProxiesError,
            workspaceId,
            emailProxyIds,
        });
        throw fetchProxiesError;
    }

    const existingEmailProxyIds =
        existingEmailProxies?.map((ep) => ep.id) || [];
    const finalAssignments = validAssignments.filter((a) =>
        existingEmailProxyIds.includes(a.emailProxyId),
    );

    if (finalAssignments.length === 0) {
        return {
            successful: 0,
            failed: assignments.length,
            assignedMailboxIds: [],
        };
    }

    // Perform bulk updates using individual updates (Supabase doesn't support bulk updates with different values)
    const updatePromises = finalAssignments.map(async (assignment) => {
        const { error } = await supabase
            .from("mailboxes")
            .update({ email_proxy_id: assignment.emailProxyId })
            .eq("id", assignment.mailboxId)
            .eq("workspace_id", workspaceId);

        return { assignment, error };
    });

    const results = await Promise.allSettled(updatePromises);
    const successful = results.filter(
        (result) => result.status === "fulfilled" && !result.value.error,
    ).length;
    const failed = assignments.length - successful;
    const assignedMailboxIds = results
        .filter(
            (result) => result.status === "fulfilled" && !result.value.error,
        )
        .map(
            (result) =>
                (
                    result as PromiseFulfilledResult<{
                        assignment: { mailboxId: string; emailProxyId: string };
                    }>
                ).value.assignment.mailboxId,
        );

    logger.info("Bulk IP assignment completed", {
        workspaceId,
        totalAssignments: assignments.length,
        successful,
        failed,
        assignedMailboxIds,
    });

    return {
        successful,
        failed,
        assignedMailboxIds,
    };
}
