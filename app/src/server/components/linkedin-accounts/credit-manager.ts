"use server";

import { createSupabaseServiceClient } from "@/server/services/supabase";
import { CreditType } from "@reachpilot-ai/db/src/types/knex";
import log from "@/server/utils/log";
import dayjs from "dayjs";

interface LinkedInAccountCreditUsage {
    linkedin_connect_used: number;
    linkedin_message_used: number;
    linkedin_interact_used: number;
    linkedin_follow_used: number;
    linkedin_leadsearch_used: number;
    usage_reset_date: string;
}

interface UpdateLinkedInAccountUsageParams {
    linkedinAccountId: string;
    creditType: CreditType;
    amount: number;
}

export async function getLinkedInAccountCreditUsage(
    linkedinAccountId: string,
): Promise<LinkedInAccountCreditUsage | null> {
    const supabaseAdmin = createSupabaseServiceClient();

    try {
        // First, check and reset usage if needed
        const { error: resetError } = await supabaseAdmin
            .from("linkedin_accounts")
            .update({
                linkedin_connect_used: 0,
                linkedin_message_used: 0,
                linkedin_interact_used: 0,
                linkedin_follow_used: 0,
                linkedin_leadsearch_used: 0,
                usage_reset_date: dayjs().endOf("day").toISOString(),
            })
            .eq("id", linkedinAccountId)
            .lt("usage_reset_date", dayjs().toISOString());

        if (resetError) {
            log.error("Failed to reset LinkedIn account usage", {
                linkedinAccountId,
                error: resetError,
            });
        }

        // Then get the current usage
        const { data, error } = await supabaseAdmin
            .from("linkedin_accounts")
            .select(
                "linkedin_connect_used, linkedin_message_used, linkedin_interact_used, linkedin_follow_used, linkedin_leadsearch_used, usage_reset_date",
            )
            .eq("id", linkedinAccountId)
            .single();

        if (error || !data) {
            log.error("Failed to get LinkedIn account credit usage", {
                linkedinAccountId,
                error,
            });
            return null;
        }

        return data as LinkedInAccountCreditUsage;
    } catch (error) {
        log.error("Error getting LinkedIn account credit usage", {
            linkedinAccountId,
            error,
        });
        return null;
    }
}

export async function updateLinkedInAccountUsage(
    params: UpdateLinkedInAccountUsageParams,
): Promise<boolean> {
    const { linkedinAccountId, creditType, amount } = params;
    const supabaseAdmin = createSupabaseServiceClient();

    try {
        // Get current usage to check if we need to reset
        const currentUsage =
            await getLinkedInAccountCreditUsage(linkedinAccountId);
        if (!currentUsage) {
            return false;
        }

        // Map credit type to field name
        let fieldName: string;
        switch (creditType) {
            case CreditType.LinkedinConnectsPerDay:
                fieldName = "linkedin_connect_used";
                break;
            case CreditType.LinkedinMessagesPerDay:
                fieldName = "linkedin_message_used";
                break;
            case CreditType.LinkedinInteractsPerDay:
                fieldName = "linkedin_interact_used";
                break;
            case CreditType.LinkedinFollowsPerDay:
                fieldName = "linkedin_follow_used";
                break;
            case CreditType.LinkedinLeadsearchPerDay:
                fieldName = "linkedin_leadsearch_used";
                break;
            case CreditType.LinkedinLeadCredits:
                fieldName = "linkedin_lead_credits";
                break;
            default:
                log.error("Invalid LinkedIn credit type for account usage", {
                    creditType,
                });
                return false;
        }

        // Update the specific field - the trigger will automatically reset if needed
        const updateData = { [fieldName]: amount };
        const { error } = await supabaseAdmin
            .from("linkedin_accounts")
            .update(updateData)
            .eq("id", linkedinAccountId);

        if (error) {
            log.error("Failed to update LinkedIn account usage", {
                linkedinAccountId,
                creditType,
                amount,
                error,
            });
            return false;
        }

        return true;
    } catch (error) {
        log.error("Error updating LinkedIn account usage", {
            linkedinAccountId,
            creditType,
            amount,
            error,
        });
        return false;
    }
}

export async function getLinkedInAccountByEmail(
    email: string,
    workspaceId: string,
): Promise<string | null> {
    const supabaseAdmin = createSupabaseServiceClient();

    try {
        const { data, error } = await supabaseAdmin
            .from("linkedin_accounts")
            .select("id")
            .eq("email", email)
            .eq("workspace_id", workspaceId)
            .single();

        if (error || !data) {
            log.error("Failed to get LinkedIn account by email", {
                email,
                workspaceId,
                error,
            });
            return null;
        }

        return data.id;
    } catch (error) {
        log.error("Error getting LinkedIn account by email", {
            email,
            workspaceId,
            error,
        });
        return null;
    }
}

export async function getLinkedInAccountsUsageForWorkspace(
    workspaceId: string,
): Promise<{
    linkedin_connect_used: number;
    linkedin_message_used: number;
    linkedin_interact_used: number;
    linkedin_follow_used: number;
    linkedin_leadsearch_used: number;
}> {
    const supabaseAdmin = createSupabaseServiceClient();

    try {
        // First, reset usage for all accounts in the workspace that are past their reset date
        const { error: resetError } = await supabaseAdmin
            .from("linkedin_accounts")
            .update({
                linkedin_connect_used: 0,
                linkedin_message_used: 0,
                linkedin_interact_used: 0,
                linkedin_follow_used: 0,
                linkedin_leadsearch_used: 0,
                usage_reset_date: dayjs().endOf("day").toISOString(),
            })
            .eq("workspace_id", workspaceId)
            .lt("usage_reset_date", dayjs().toISOString());

        if (resetError) {
            log.error("Failed to reset LinkedIn accounts usage for workspace", {
                workspaceId,
                error: resetError,
            });
        }

        // Then get the current usage for all accounts
        const { data, error } = await supabaseAdmin
            .from("linkedin_accounts")
            .select(
                "linkedin_connect_used, linkedin_message_used, linkedin_interact_used, linkedin_follow_used, linkedin_leadsearch_used",
            )
            .eq("workspace_id", workspaceId);

        if (error || !data) {
            log.error("Failed to get LinkedIn accounts usage for workspace", {
                workspaceId,
                error,
            });
            return {
                linkedin_connect_used: 0,
                linkedin_message_used: 0,
                linkedin_interact_used: 0,
                linkedin_follow_used: 0,
                linkedin_leadsearch_used: 0,
            };
        }

        // Sum up usage across all accounts
        const totalUsage = data.reduce(
            (acc, account) => ({
                linkedin_connect_used:
                    acc.linkedin_connect_used +
                    (account.linkedin_connect_used || 0),
                linkedin_message_used:
                    acc.linkedin_message_used +
                    (account.linkedin_message_used || 0),
                linkedin_interact_used:
                    acc.linkedin_interact_used +
                    (account.linkedin_interact_used || 0),
                linkedin_follow_used:
                    acc.linkedin_follow_used +
                    (account.linkedin_follow_used || 0),
                linkedin_leadsearch_used:
                    acc.linkedin_leadsearch_used +
                    (account.linkedin_leadsearch_used || 0),
            }),
            {
                linkedin_connect_used: 0,
                linkedin_message_used: 0,
                linkedin_interact_used: 0,
                linkedin_follow_used: 0,
                linkedin_leadsearch_used: 0,
            },
        );

        return totalUsage;
    } catch (error) {
        log.error("Error getting LinkedIn accounts usage for workspace", {
            workspaceId,
            error,
        });
        return {
            linkedin_connect_used: 0,
            linkedin_message_used: 0,
            linkedin_interact_used: 0,
            linkedin_follow_used: 0,
            linkedin_leadsearch_used: 0,
        };
    }
}

export async function resetLinkedInAccountUsage(
    linkedinAccountId: string,
): Promise<boolean> {
    const supabaseAdmin = createSupabaseServiceClient();

    try {
        // Use the database function to reset the account
        const { error } = await supabaseAdmin
            .from("linkedin_accounts")
            .update({
                linkedin_connect_used: 0,
                linkedin_message_used: 0,
                linkedin_interact_used: 0,
                linkedin_follow_used: 0,
                linkedin_leadsearch_used: 0,
                usage_reset_date: dayjs().endOf("day").toISOString(),
            })
            .eq("id", linkedinAccountId);

        if (error) {
            log.error("Failed to reset LinkedIn account usage", {
                linkedinAccountId,
                error,
            });
            return false;
        }

        log.info("Successfully reset LinkedIn account usage", {
            linkedinAccountId,
        });
        return true;
    } catch (error) {
        log.error("Error resetting LinkedIn account usage", {
            linkedinAccountId,
            error,
        });
        return false;
    }
}

export async function resetAllLinkedInAccountsUsage(): Promise<boolean> {
    const supabaseAdmin = createSupabaseServiceClient();

    try {
        // Use the database function to reset all accounts
        const { error } = await supabaseAdmin
            .from("linkedin_accounts")
            .update({
                linkedin_connect_used: 0,
                linkedin_message_used: 0,
                linkedin_interact_used: 0,
                linkedin_follow_used: 0,
                linkedin_leadsearch_used: 0,
                usage_reset_date: dayjs().endOf("day").toISOString(),
            })
            .lt("usage_reset_date", dayjs().toISOString());

        if (error) {
            log.error("Failed to reset all LinkedIn accounts usage", { error });
            return false;
        }

        log.info("Successfully reset all LinkedIn accounts usage");
        return true;
    } catch (error) {
        log.error("Error resetting all LinkedIn accounts usage", { error });
        return false;
    }
}
