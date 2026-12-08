import { ApiError } from "@/common/models/api/ApiError";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { PostgresErrorCode } from "@/server/services/supabase/errors";
import log from "@/server/utils/log";
import {
    linkedinAccountInsert,
    linkedinAccountRow,
    campaignStatus,
} from "@reachpilot-ai/db";
import { z } from "zod";
import * as campaignDb from "@/server/components/campaigns/database";
import * as sellerPersonaDb from "@/server/components/seller-personas/database";

export async function getAllLinkedinAccounts(workspaceId: string) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("linkedin_accounts")
        .select(
            `
            *,
            linkedin_seller_personas(
                seller_persona_id,
                linkedin_account_id
            )
        `,
        )
        .eq("workspace_id", workspaceId);

    if (error) {
        throw error;
    }

    const parsed = z.array(linkedinAccountRow).safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getLinkedinAccount(
    workspaceId: string,
    accountId: string,
) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("linkedin_accounts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", accountId)
        .single();

    if (error) {
        throw error;
    }

    if (!data) {
        throw new ApiError({
            message: "LinkedIn account not found",
            status: 404,
        });
    }

    const parsed = linkedinAccountRow.safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function createLinkedinAccount(
    account: z.infer<typeof linkedinAccountInsert>,
) {
    log.debug("Creating LinkedIn account in database", { account });
    const supabase = createSupabaseServiceClient();

    // First check if account exists with same email and workspace_id
    if (account.email) {
        const { data: existingAccount } = await supabase
            .from("linkedin_accounts")
            .select("*")
            .eq("workspace_id", account.workspace_id)
            .eq("email", account.email)
            .single();

        if (existingAccount) {
            return existingAccount;
        }
    }

    const { data, error } = await supabase
        .from("linkedin_accounts")
        .insert(account)
        .select()
        .single();

    if (error) {
        if (error.code === PostgresErrorCode.UNIQUE_CONSTRAINT) {
            throw new ApiError({
                message: "This LinkedIn account is already associated",
                status: 409,
            });
        }
        throw error;
    }

    const parsed = linkedinAccountRow.safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function deleteLinkedinAccount(
    workspaceId: string,
    accountId: string,
) {
    const supabase = createSupabaseServiceClient();

    // First check if the account exists and belongs to the workspace
    await getLinkedinAccount(workspaceId, accountId);

    // 1. Find all seller personas associated with this LinkedIn account
    const { data: linkedSellerPersonas, error: lspError } = await supabase
        .from("linkedin_seller_personas")
        .select("seller_persona_id")
        .eq("linkedin_account_id", accountId);
    if (lspError) {
        throw lspError;
    }

    if (linkedSellerPersonas && linkedSellerPersonas.length > 0) {
        // 2. For each seller persona, check if associated with any campaign
        const sellerPersonaIds = linkedSellerPersonas.map(
            (row) => row.seller_persona_id,
        );
        const { data: campaignLinks, error: cspError } = await supabase
            .from("campaign_seller_personas")
            .select("campaign_id")
            .in("seller_persona_id", sellerPersonaIds);
        if (cspError) {
            throw cspError;
        }

        if (campaignLinks && campaignLinks.length > 0) {
            throw new ApiError({
                message:
                    "This LinkedIn account is associated with one or more campaigns. Please remove it from all campaigns before deleting.",
                status: 400,
            });
        }
    }

    const { error } = await supabase
        .from("linkedin_accounts")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", accountId);

    if (error) {
        throw error;
    }

    return { success: true };
}

export interface AccountAssociations {
    sellerPersonas: Array<{
        id: string;
        name?: string;
        campaigns: Array<{
            id: string;
            name?: string;
            status: string;
            action: "pause_and_remove" | "remove_only";
        }>;
    }>;
    actions: {
        campaignsToPause: number;
        campaignsToRemoveFrom: number;
        personasToDisassociate: number;
    };
}

const getAssociatedSellerPersonas = async (
    workspaceId: string,
    linkedinAccountId: string,
) => {
    const supabase = createSupabaseServiceClient();

    // 1. Find all seller personas associated with this LinkedIn account
    const { data: associatedLinkedInSellerPersonas, error } = await supabase
        .from("linkedin_seller_personas")
        .select(
            `
            seller_persona_id,
            seller_personas!inner(
                id,
                name
            )
        `,
        )
        .eq("linkedin_account_id", linkedinAccountId);

    if (error) {
        log.error(
            "Error getting seller personas associated with LinkedIn account",
            { error, workspaceId, accountId: linkedinAccountId },
        );
        throw error;
    }

    return associatedLinkedInSellerPersonas;
};

export async function getAccountAssociations(
    workspaceId: string,
    accountId: string,
): Promise<AccountAssociations> {
    const supabase = createSupabaseServiceClient();

    // First check if the account exists and belongs to the workspace
    await getLinkedinAccount(workspaceId, accountId);

    const linkedSellerPersonas = await getAssociatedSellerPersonas(
        workspaceId,
        accountId,
    );

    const associations: AccountAssociations = {
        sellerPersonas: [],
        actions: {
            campaignsToPause: 0,
            campaignsToRemoveFrom: 0,
            personasToDisassociate: linkedSellerPersonas?.length || 0,
        },
    };

    if (!linkedSellerPersonas || linkedSellerPersonas.length === 0) {
        return associations;
    }

    // 2. For each seller persona, get associated campaigns
    for (const linkedPersona of linkedSellerPersonas) {
        const { data: associatedCampaigns, error: associatedCampaignsError } =
            await supabase
                .from("campaign_seller_personas")
                .select(
                    `
                campaign_id,
                campaigns!inner(
                    id,
                    name,
                    status
                )
            `,
                )
                .eq("seller_persona_id", linkedPersona.seller_persona_id);

        if (associatedCampaignsError) {
            log.error(
                "Error getting campaigns associated with seller persona",
                { error: associatedCampaignsError, workspaceId, accountId },
            );
            throw associatedCampaignsError;
        }

        const campaigns = (associatedCampaigns || []).map((link) => {
            const campaign = (
                link as {
                    campaigns: { id: string; name: string; status: string };
                }
            ).campaigns;
            const action =
                campaign.status === campaignStatus.Values.Running
                    ? ("pause_and_remove" as const)
                    : ("remove_only" as const);

            if (action === "pause_and_remove") {
                associations.actions.campaignsToPause++;
            }
            associations.actions.campaignsToRemoveFrom++;

            return {
                id: campaign.id,
                name: campaign.name,
                status: campaign.status,
                action,
            };
        });

        associations.sellerPersonas.push({
            id: linkedPersona.seller_persona_id,
            name: (linkedPersona as { seller_personas?: { name?: string } })
                .seller_personas?.name,
            campaigns,
        });
    }

    return associations;
}

export async function deleteLinkedinAccountAutomated(
    workspaceId: string,
    accountId: string,
): Promise<{ success: true; actionsPerformed: string[] }> {
    const supabase = createSupabaseServiceClient();
    const actionsPerformed: string[] = [];

    // First check if the account exists and belongs to the workspace
    await getLinkedinAccount(workspaceId, accountId);

    const linkedSellerPersonas = await getAssociatedSellerPersonas(
        workspaceId,
        accountId,
    );

    if (linkedSellerPersonas && linkedSellerPersonas.length > 0) {
        const sellerPersonaIds = linkedSellerPersonas.map(
            (row) => row.seller_persona_id,
        );

        // 2. For each seller persona, handle associated campaigns
        for (const personaId of sellerPersonaIds) {
            const { data: campaignLinks, error: cspError } = await supabase
                .from("campaign_seller_personas")
                .select(
                    `
                campaign_id,
                campaigns!inner(
                    id,
                    name,
                    status,
                    workspace_id
                    )
                    `,
                )
                .eq("seller_persona_id", personaId);

            if (cspError) {
                throw cspError;
            }

            if (campaignLinks && campaignLinks.length > 0) {
                for (const link of campaignLinks) {
                    const campaign = (
                        link as {
                            campaigns: {
                                id: string;
                                name: string;
                                status: string;
                                workspace_id: string;
                            };
                        }
                    ).campaigns;

                    // If campaign is running, pause it first
                    if (campaign.status === campaignStatus.Values.Running) {
                        await campaignDb.updateCampaign({
                            id: campaign.id,
                            workspace_id: campaign.workspace_id,
                            status: campaignStatus.Values.Paused,
                            pause_reason:
                                "LinkedIn account deletion - automated pause",
                        });
                        actionsPerformed.push(
                            `Paused campaign: ${campaign.name}`,
                        );
                    }

                    // Get current campaign seller personas before deletion
                    const currentPersonas =
                        await campaignDb.getCampaignSellerPersonas(
                            campaign.workspace_id,
                            campaign.id,
                        );

                    // Remove all seller personas from campaign
                    await campaignDb.deleteCampaignSellerPersonas(campaign.id);

                    // Re-add personas that are not being deleted (not associated with this LinkedIn account)
                    const personasToKeep = currentPersonas.filter(
                        (p) => !sellerPersonaIds.includes(p.seller_persona_id),
                    );

                    if (personasToKeep.length > 0) {
                        await campaignDb.upsertCampaignSellerPersonas(
                            personasToKeep.map((persona) => ({
                                campaign_id: campaign.id,
                                seller_persona_id: persona.seller_persona_id,
                            })),
                        );
                    }

                    actionsPerformed.push(
                        `Removed seller persona from campaign: ${campaign.name}`,
                    );
                }
            }

            // 3. Remove LinkedIn account association from seller persona
            await sellerPersonaDb.deleteLinkedinSellerPersona(personaId);
            actionsPerformed.push(
                `Disassociated LinkedIn account from seller persona`,
            );
        }
    }

    return { success: true, actionsPerformed };
}
