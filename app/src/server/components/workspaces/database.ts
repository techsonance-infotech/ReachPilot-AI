import { ApiError } from "@/common/models/api/ApiError";
import { WithId, WorkspaceRole, WorkspaceUpdate } from "@reachpilot-ai/db";
import {
    invitationInsert,
    InvitationInsert,
    invitationRow,
    InvitationUpdate,
} from "@reachpilot-ai/db";
import { workspaceInsert, WorkspaceInsert, workspaceRow } from "@reachpilot-ai/db";
import {
    workspaceUserInsert,
    WorkspaceUserInsert,
    workspaceUserRow,
    WorkspaceUserRowWithRelationships,
    workspaceUserUpdate,
    WorkspaceUserUpdate,
} from "@reachpilot-ai/db";
import {
    createSupabaseServiceClient,
    getUserById,
} from "@/server/services/supabase";
import logger from "@/server/utils/log";
import { User } from "@supabase/supabase-js";
import log from "@/server/utils/log";
import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import pg from "@/server/services/db";

export const getAllWorkspacesForUser = async (userId: string) => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspaces")
        .select("*, workspace_users!inner(user_id)")
        .eq("workspace_users.user_id", userId);

    if (error) {
        log.error("Error fetching all workspaces for user", {
            userId,
            error,
        });
        throw error;
    }

    const results = await Promise.all(
        data.map(async (workspaceUser) => {
            const user = await getUserById(workspaceUser.owner_id);

            return {
                ...workspaceUser,
                owner_email: user.email,
            };
        }),
    );

    return results.map(({ workspace_users: _, ...workspace }) => workspace);
};

export const getAllMyWorkspaces = async (userId: string) => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspaces")
        .select("*, workspace_users!inner(user_id, role)")
        .eq("workspace_users.user_id", userId);

    if (error) {
        log.error("Error fetching all workspaces for user", {
            userId,
            error,
        });
        throw error;
    }

    const workspaceIds = data.map((ws) => ws.id);

    const memberCountsPromises = workspaceIds.map(async (workspaceId) => {
        const { count, error: countError } = await supabase
            .from("workspace_users")
            .select("id", { count: "exact", head: true })
            .eq("workspace_id", workspaceId);

        if (countError) {
            log.error(
                `Error fetching member count for workspace ${workspaceId}`,
                {
                    countError,
                },
            );
            return { workspaceId, count: 0 };
        }

        return { workspaceId, count: count ?? 0 };
    });

    const memberCounts = await Promise.all(memberCountsPromises);

    const memberCountMap: Record<string, number> = Object.fromEntries(
        memberCounts.map(({ workspaceId, count }) => [workspaceId, count]),
    );

    const results = await Promise.all(
        data.map(async (workspaceUser) => {
            const user = await getUserById(workspaceUser.owner_id);
            return {
                ...workspaceUser,
                owner_email: user.email,
                role: workspaceUser.workspace_users[0].role,
                member_count: memberCountMap[workspaceUser.id] || 0,
            };
        }),
    );

    return results.map(({ workspace_users: _, ...workspace }) => workspace);
};

export const createWorkspaceByUserId = async (
    userId: string,
    workspaceData: WorkspaceInsert,
) => {
    const supabase = createSupabaseServiceClient();
    const parsedBody = workspaceInsert.safeParse(workspaceData);

    if (parsedBody.error) {
        throw parsedBody.error;
    }
    const { data: existingWorkspace, error: existingError } = await supabase
        .from("workspaces")
        .select("id")
        .eq("owner_id", userId)
        .eq("name", parsedBody.data.name || "My Workspace")
        .maybeSingle();

    if (existingError) {
        throw existingError;
    }

    if (existingWorkspace) {
        throw new Error("A workspace with this name already exists.");
    }

    const result = await supabase
        .from("workspaces")
        .insert({
            name: parsedBody.data.name || "My Workspace",
            owner_id: userId,
            subscription_id: parsedBody.data.subscription_id,
            stripe_customer_id: parsedBody.data.stripe_customer_id,
            has_default_payment_method:
                parsedBody.data.has_default_payment_method,
            skipped_onboarding_steps: parsedBody.data.skipped_onboarding_steps,
        })
        .select()
        .maybeSingle();

    if (result.error) {
        throw result.error;
    }

    const parsed = workspaceRow.safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
};

export const addUserToWorkspace = async (
    userId: string,
    workspaceId: string,
    role: WorkspaceRole,
) => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspace_users")
        .insert({
            workspace_id: workspaceId,
            user_id: userId,
            role: role,
        })
        .select()
        .maybeSingle();

    if (error) {
        log.error("Error adding user to workspace", {
            error,
            userId,
            workspaceId,
            role,
        });
        throw error;
    }

    return data;
};

export const insertInvitation = async (invitation: InvitationInsert) => {
    const supabase = createSupabaseServiceClient();
    const invitationInsertData = invitationInsert.safeParse(invitation);

    if (invitationInsertData.error) {
        throw invitationInsertData.error;
    }

    const { data: existingInvitation, error: checkError } = await supabase
        .from("invitations")
        .select("id")
        .eq("email", invitationInsertData.data.email)
        .eq("workspace_id", invitationInsertData.data.workspace_id)
        .eq("accepted", false)
        .maybeSingle();

    if (checkError) {
        throw checkError;
    }

    if (existingInvitation) {
        throw new Error(
            "An invitation with this email already exists for the workspace.",
        );
    }

    const { data: resultData, error: insertError } = await supabase
        .from("invitations")
        .insert(invitationInsertData.data)
        .select()
        .single();

    if (insertError) {
        throw insertError;
    }

    const parsed = invitationRow.safeParse(resultData);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
};

export const getInvitationByToken = async (invitationToken: string) => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .eq("token", invitationToken)
        .maybeSingle();

    if (error) {
        log.error("Error fetching invitation by token", {
            error,
            invitationToken,
        });
        throw error;
    }

    return data;
};

export const addInvitedUserToWorkspace = async (
    userId: string,
    insertInvitedUser: WorkspaceUserInsert,
) => {
    const supabase = createSupabaseServiceClient();
    const parsedBody = workspaceUserInsert.safeParse(insertInvitedUser);

    if (parsedBody.error) {
        throw parsedBody.error;
    }

    const result = await supabase
        .from("workspace_users")
        .insert({
            workspace_id: parsedBody.data.workspace_id,
            user_id: userId,
            role: parsedBody.data.role,
        })
        .select()
        .maybeSingle();

    await supabase.auth.admin.updateUserById(userId, {
        app_metadata: { current_workspace_id: parsedBody.data.workspace_id },
    });

    if (result.error) {
        throw result.error;
    }
    const parsed = workspaceUserRow.safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }
    return parsed.data;
};

export const updateInvitation = async (
    invitation: InvitationUpdate & { id: string },
) => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("invitations")
        .update(invitation)
        .eq("id", invitation.id)
        .select("*")
        .single();

    if (error) {
        log.error("Error updating invitation", {
            error,
            invitation,
        });
        throw error;
    }

    return data;
};

export async function updateCurrentWorkspaceForUser(
    userId: string,
    workspaceId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase.auth.admin.updateUserById(userId, {
        app_metadata: { current_workspace_id: workspaceId },
    });

    if (error) {
        throw error;
    }

    return workspaceId;
}

export async function setCurrentWorkspaceToDefaultForUser(userId: string) {
    const supabase = createSupabaseServiceClient();

    const defaultWorkspace = await getDefaultWorkspaceForUser(userId);

    if (!defaultWorkspace) {
        throw new ApiError({
            status: 404,
            message: "No default workspace found for this user.",
        });
    }

    const { error } = await supabase.auth.admin.updateUserById(userId, {
        app_metadata: { current_workspace_id: defaultWorkspace.id },
    });

    if (error) {
        throw error;
    }

    return;
}

export async function getDefaultWorkspaceForUser(userId: string) {
    const supabase = createSupabaseServiceClient();

    const { data: workspace, error } = await supabase
        .from("workspaces")
        .select("id, created_at")
        .eq("owner_id", userId)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return workspace;
}

export const updateWorkspace = async (workspace: WithId<WorkspaceUpdate>) => {
    const supabase = createSupabaseServiceClient();

    const result = await supabase
        .from("workspaces")
        .update(workspace)
        .eq("id", workspace.id)
        .single();

    if (result.error) {
        log.error("Error updating workspace", {
            error: result.error,
            workspace,
        });
        throw result.error;
    }
    return result.data;
};

export async function updateWorkspaceUser(
    workspaceUser: WorkspaceUserUpdate & {
        user_id: string;
        workspace_id: string;
    },
) {
    const supabase = createSupabaseServiceClient();

    const parsed = workspaceUserUpdate.safeParse(workspaceUser);

    if (parsed.error) {
        throw parsed.error;
    }

    const { data, error } = await supabase
        .from("workspace_users")
        .update(parsed.data)
        .eq("user_id", workspaceUser.user_id)
        .eq("workspace_id", workspaceUser.workspace_id)
        .select("*")
        .single();

    if (error) {
        throw error;
    }

    return data;
}

export async function getAllInvitationsForWorkspace(workspaceId: string) {
    const supabase = createSupabaseServiceClient();
    const result = await supabase
        .from("invitations")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("accepted", false);

    return result.data;
}

export async function deleteWorkspace(userId: string, workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const defaultWorkspace = await getDefaultWorkspaceForUser(userId);
    const workspace = await getWorkspace(workspaceId);
    if (!workspace || !defaultWorkspace) {
        throw new ApiError({
            status: 404,
            message: "Workspace not found",
        });
    }

    if (workspace?.owner_id !== userId) {
        throw new ApiError({
            status: 403,
            message: "Only the creator of the workspace can delete it",
        });
    }

    if (defaultWorkspace.id === workspaceId) {
        throw new ApiError({
            status: 403,
            message: "Deleting the default workspace is not allowed",
        });
    }

    const workspaceUsers = await getAllUsersInWorkspace(workspaceId);

    await Promise.all(
        workspaceUsers.map(async (workspaceUser) => {
            return setCurrentWorkspaceToDefaultForUser(workspaceUser.user_id);
        }),
    );

    const { error: deleteError } = await supabase
        .from("workspaces")
        .delete()
        .eq("id", workspaceId)
        .eq("owner_id", userId);

    if (deleteError) {
        throw deleteError;
    }
}

export async function deleteWorkspaceUser(userId: string, workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("workspace_users")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("user_id", userId);

    if (error) {
        throw error;
    }

    await setCurrentWorkspaceToDefaultForUser(userId);
}

export async function userHasAccessToWorkspace(
    userOrUserId: User | string,
    workspaceId: string,
) {
    const userWorkspace = await getUserWorkspace(userOrUserId, workspaceId);

    return userWorkspace !== null;
}

export async function getUserWorkspace(
    userOrUserId: User | string,
    workspaceId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspace_users")
        .select("*")
        .eq(
            "user_id",
            typeof userOrUserId === "string" ? userOrUserId : userOrUserId.id,
        )
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching user workspace", {
            error,
            userOrUserId,
            workspaceId,
        });
        throw error;
    }

    return data;
}

export async function getUserCurrentWorkspace(userId: string) {
    const user = await getUserById(userId);

    const currentWorkspaceId = user.app_metadata.current_workspace_id;

    if (!currentWorkspaceId) {
        throw new ApiError({
            status: 401,
            message: "No workspace associated with this user",
        });
    }

    const workspace = await getWorkspace(currentWorkspaceId);

    if (!workspace) {
        throw new ApiError({
            status: 401,
            message: "No workspace associated with this user",
        });
    }
    if (workspace.subscription_id) {
        // This creates a default plan if it does not exist, otherwise ignored
        await getActiveSubscriptionForWorkspace(workspace);
    }

    return workspace;
}

export async function getAllUsersInWorkspace(
    workspaceId: string,
): Promise<WorkspaceUserRowWithRelationships[]> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspace_users")
        .select("*")
        .eq("workspace_id", workspaceId);

    if (error) {
        throw error;
    }

    const results = await Promise.all(
        data.map(async (workspaceUser) => {
            const user = await getUserById(workspaceUser.user_id);

            return { ...workspaceUser, user };
        }),
    );

    return results;
}

export async function getAllUsedWorkspacesFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("credit_type", "workspace_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error("Error fetching workspace_credits used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}
export async function getAllUsersInWorkspaceFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("credit_type", "seat_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getAllInvitationsBySubscriptionId(
    subscriptionId: string,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscriptionId);

    if (!workspaces || workspaces.length === 0) {
        return [];
    }

    const workspaceIds = workspaces.map((workspace) => workspace.id);

    const invitations = await pg("invitations")
        .select("*")
        .whereIn("workspace_id", workspaceIds);

    return invitations;
}

export async function getAllUsedLeadSearchCreditsFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("credit_type", "lead_search_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}
export async function getAllUsedLeadEnrichmentCreditsFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("credit_type", "lead_enrichment_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getInvitation(workspaceId: string, invitationId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("invitations")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", invitationId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    return data;
}

export async function deleteInvitation(user: User, invitationId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error: workspaceUserError } = await supabase
        .from("workspace_users")
        .select("workspace_id, workspaces!inner(invitations!inner(id))")
        .eq("user_id", user.id)
        .eq("workspaces.invitations.id", invitationId)
        .maybeSingle();

    if (!data) {
        throw new ApiError({
            status: 403,
            message: "You do not have access to this workspace",
        });
    }

    if (workspaceUserError) {
        throw workspaceUserError;
    }

    const { error } = await supabase
        .from("invitations")
        .delete()
        .eq("id", invitationId);

    if (error) {
        logger.error({
            message: "Error deleting invitation",
            error,
            user,
        });
        throw new ApiError({
            status: 500,
            message: "Error deleting invitation",
        });
    }
}

export async function getWorkspace(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", workspaceId)
        .maybeSingle();

    if (error) {
        logger.error("Error fetching workspace", {
            error,
            workspaceId,
        });
        throw error;
    }

    return data;
}

export async function getWorkspaceBySubscriptionId(subscriptionId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("subscription_id", subscriptionId)
        .maybeSingle();

    if (error) {
        logger.error("Error fetching workspace by subscription id", {
            error,
            subscriptionId,
        });
        throw error;
    }

    return data;
}

export async function getWorkspaceByOwnerId(userId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("owner_id", userId)
        .maybeSingle();

    if (error) {
        logger.error("Error fetching workspace by owner id", {
            error,
            userId,
        });

        throw error;
    }

    return data;
}

export async function getAllWorkspacesBySubscription(subscriptionId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("subscription_id", subscriptionId);

    if (error) {
        logger.error("Error fetching all workspaces by subscription", {
            error,
            subscriptionId,
        });
        throw error;
    }

    return data;
}

/**
 * Get all workspaces for super-admin use
 * This bypasses the normal user-workspace association checks
 * SECURITY: This function should ONLY be called by super-admin endpoints
 */
export async function getAllWorkspacesForSuperAdmin() {
    const supabase = createSupabaseServiceClient();

    logger.info("getAllWorkspacesForSuperAdmin: Starting privileged query");

    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        logger.error("Error fetching all workspaces for super-admin", {
            error,
        });
        throw error;
    }

    logger.info("getAllWorkspacesForSuperAdmin: Found workspaces", {
        count: data.length,
    });

    const results = await Promise.all(
        data.map(async (workspace) => {
            try {
                const user = await getUserById(workspace.owner_id);
                return {
                    ...workspace,
                    owner_email: user.email,
                };
            } catch (error) {
                logger.warn("Could not fetch owner email for workspace", {
                    workspaceId: workspace.id,
                    ownerId: workspace.owner_id,
                    error,
                });
                return {
                    ...workspace,
                    owner_email: "Unknown",
                };
            }
        }),
    );

    logger.info("getAllWorkspacesForSuperAdmin: Returning results", {
        count: results.length,
    });

    return results;
}

/**
 * Get all workspaces with member counts for super-admin use
 * SECURITY: This function should ONLY be called by super-admin endpoints
 */
export async function getAllMyWorkspacesForSuperAdmin() {
    const supabase = createSupabaseServiceClient();

    logger.info("getAllMyWorkspacesForSuperAdmin: Starting privileged query");

    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        logger.error("Error fetching all workspaces for super-admin", {
            error,
        });
        throw error;
    }

    const workspaceIds = data.map((ws) => ws.id);

    const memberCountsPromises = workspaceIds.map(async (workspaceId) => {
        const { count, error: countError } = await supabase
            .from("workspace_users")
            .select("id", { count: "exact", head: true })
            .eq("workspace_id", workspaceId);

        if (countError) {
            logger.error(
                `Error fetching member count for workspace ${workspaceId}`,
                {
                    countError,
                },
            );
            return { workspaceId, count: 0 };
        }

        return { workspaceId, count: count ?? 0 };
    });

    const memberCounts = await Promise.all(memberCountsPromises);

    const memberCountMap: Record<string, number> = Object.fromEntries(
        memberCounts.map(({ workspaceId, count }) => [workspaceId, count]),
    );

    const results = await Promise.all(
        data.map(async (workspace) => {
            try {
                const user = await getUserById(workspace.owner_id);
                return {
                    ...workspace,
                    owner_email: user.email,
                    role: "Owner" as WorkspaceRole, // Super-admin has Owner privileges
                    member_count: memberCountMap[workspace.id] || 0,
                };
            } catch (error) {
                logger.warn("Could not fetch owner email for workspace", {
                    workspaceId: workspace.id,
                    ownerId: workspace.owner_id,
                    error,
                });
                return {
                    ...workspace,
                    owner_email: "Unknown",
                    role: "Owner" as WorkspaceRole, // Super-admin has Owner privileges
                    member_count: memberCountMap[workspace.id] || 0,
                };
            }
        }),
    );

    logger.info("getAllMyWorkspacesForSuperAdmin: Returning results", {
        count: results.length,
    });

    return results;
}

/**
 * Get the owner of a workspace
 * Returns the owner's email address
 */
export async function getWorkspaceOwner(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    // First, get the workspace owner's user_id from workspace_users table
    // Use limit(1) to handle cases where there might be multiple owners
    const { data: workspaceOwner, error } = await supabase
        .from("workspace_users")
        .select("user_id")
        .eq("workspace_id", workspaceId)
        .eq("role", "Owner")
        .limit(1)
        .maybeSingle();

    if (error) {
        logger.error("Error getting workspace owner", {
            error,
            workspaceId,
        });
        throw error;
    }

    if (!workspaceOwner?.user_id) {
        throw new Error(`No owner found for workspace ${workspaceId}`);
    }

    // Then, get the user's email using the auth admin API
    const { data: userData, error: userError } =
        await supabase.auth.admin.getUserById(workspaceOwner.user_id);

    if (userError) {
        logger.error("Error getting user by ID", {
            error: userError,
            userId: workspaceOwner.user_id,
        });
        throw userError;
    }

    if (!userData?.user?.email) {
        throw new Error(
            `No email found for workspace owner ${workspaceOwner.user_id}`,
        );
    }

    return {
        email: userData.user.email,
    };
}

/**
 * Get all workspace owners (multiple owners support)
 * Returns all owners with their emails
 */
export async function getAllWorkspaceOwners(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    // Get all workspace owners' user_ids from workspace_users table
    const { data: workspaceOwners, error } = await supabase
        .from("workspace_users")
        .select("user_id")
        .eq("workspace_id", workspaceId)
        .eq("role", "Owner");

    if (error) {
        logger.error("Error getting workspace owners", {
            error,
            workspaceId,
        });
        throw error;
    }

    if (!workspaceOwners || workspaceOwners.length === 0) {
        throw new Error(`No owners found for workspace ${workspaceId}`);
    }

    // Get all owners' emails using the auth admin API
    const ownersData = await Promise.all(
        workspaceOwners.map(async (owner) => {
            const { data: userData, error: userError } =
                await supabase.auth.admin.getUserById(owner.user_id);

            if (userError) {
                logger.error("Error getting user by ID", {
                    error: userError,
                    userId: owner.user_id,
                });
                throw userError;
            }

            if (!userData?.user?.email) {
                throw new Error(
                    `No email found for workspace owner ${owner.user_id}`,
                );
            }

            return {
                user_id: owner.user_id,
                email: userData.user.email,
            };
        }),
    );

    return {
        email: ownersData[0].email,
        allOwners: ownersData,
    };
}
