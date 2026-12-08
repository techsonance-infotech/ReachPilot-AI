import { workspaceInsert } from "@reachpilot-ai/db";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import * as db from "./database";
import {
    switchUserWorkspaceBody,
    updateWorkspaceBody,
    updateWorkspaceUserBody as updateWorkspaceUserBody,
} from "@/common/models/api/workspaces/crud";
import {
    invitationTokenParam,
    inviteUserToWorkspace,
    updateInvitationBody,
} from "@/common/models/api/invitations/crud";
import { ApiError } from "@/common/models/api/ApiError";
import { assertHasHigherRoleThan } from "@/common/utils/workspaces/roles";
import {
    assertCanCreatePeople,
    assertCanCreateWorkspace,
} from "@/server/components/subscription-usage/database";
import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { isSuperAdmin } from "@/server/utils/super-admin";
import logger from "@/server/utils/log";
import { handleWorkspaceCreationError } from "@/server/utils/error-handling";

export const GET = route({ auth: "required" }, async ({ user }) => {
    return db.getAllWorkspacesForUser(user.id);
});

export const POST = route(
    { auth: "required", body: workspaceInsert },
    async ({ user, body, workspace }) => {
        try {
            const subscription =
                await getActiveSubscriptionForWorkspace(workspace);
            await assertCanCreateWorkspace(subscription);

            return controller.createWorkspaceforUser(user, {
                ...body,
                subscription_id: subscription.id,
                stripe_customer_id: workspace?.stripe_customer_id,
                has_default_payment_method:
                    workspace?.has_default_payment_method,
            });
        } catch (error) {
            await handleWorkspaceCreationError(error, {
                userId: user.id,
                workspaceId: workspace.id,
                userEmail: user.email,
                metadata: {
                    userEmail: user.email,
                    newWorkspaceBodyData: JSON.stringify(body),
                    subscriptionId: workspace?.subscription_id,
                },
            });
        }
    },
);

export const workspace = {
    PATCH: route<typeof updateWorkspaceBody, "workspaceId">(
        {
            auth: "required",
            body: updateWorkspaceBody,
            roles: ["Owner", "Manager"],
        },
        async function ({ body, params, user }) {
            const { workspaceId } = params;

            const userHasAccess = await db.userHasAccessToWorkspace(
                user,
                workspaceId,
            );

            if (!userHasAccess) {
                throw new ApiError({
                    status: 403,
                    message: "User not associated with this workspace",
                });
            }

            return db.updateWorkspace({
                id: workspaceId,
                ...body,
            });
        },
    ),

    DELETE: route<never, "workspaceId">(
        { auth: "required", roles: ["Owner"] },
        async ({ user, params }) => {
            const { workspaceId } = params;

            return db.deleteWorkspace(user.id, workspaceId);
        },
    ),

    current: {
        GET: route({ auth: "required" }, async ({ user }) => {
            return db.getUserCurrentWorkspace(user.id);
        }),
        PUT: route(
            { auth: "required", body: switchUserWorkspaceBody },
            async ({ user, body }) => {
                return controller.switchUserWorkspace(user.id, body.id);
            },
        ),
    },

    user: {
        GET: route<never, "workspaceId">(
            { auth: "required" },
            async ({ params, user }) => {
                const { workspaceId } = params;

                const userHasAccess = await db.userHasAccessToWorkspace(
                    user,
                    workspaceId,
                );

                if (!userHasAccess) {
                    throw new ApiError({
                        status: 403,
                        message: "User not associated with this workspace",
                    });
                }

                return db.getAllUsersInWorkspace(workspaceId);
            },
        ),
        PATCH: route<typeof updateWorkspaceUserBody, "workspaceId" | "userId">(
            {
                auth: "required",
                body: updateWorkspaceUserBody,
                roles: ["Owner", "Manager"],
            },
            async ({ body, params, role }) => {
                const { workspaceId, userId } = params;

                const updatedUser = await controller.updateUserInWorkspace(
                    workspaceId,
                    userId,
                    role,
                    body,
                );

                return updatedUser;
            },
        ),
        DELETE: route<never, "workspaceId" | "userId">(
            { auth: "required", roles: ["Owner", "Manager", "Viewer"] },
            async ({ params, role }) => {
                const { workspaceId, userId: memberId } = params;

                return controller.removeAccessToWorkspaceFromUser(
                    memberId,
                    role,
                    workspaceId,
                );
            },
        ),
    },

    myWorkspaces: {
        GET: route({ auth: "required" }, async ({ user }) => {
            return db.getAllMyWorkspaces(user.id);
        }),
    },

    superAdmin: {
        allWorkspaces: {
            GET: route({ auth: "required" }, async ({ user }) => {
                // SECURITY: Strict super-admin authorization check
                if (!isSuperAdmin(user)) {
                    logger.warn("Unauthorized super-admin access attempt", {
                        userEmail: user.email,
                        userId: user.id,
                        endpoint: "getAllWorkspaces",
                        timestamp: new Date().toISOString(),
                    });

                    throw new ApiError({
                        status: 403,
                        message:
                            "Access denied. Super-admin privileges required.",
                    });
                }

                logger.info("Super-admin workspace access", {
                    userEmail: user.email,
                    endpoint: "getAllWorkspaces",
                    timestamp: new Date().toISOString(),
                });

                const workspaces = await db.getAllWorkspacesForSuperAdmin();

                return workspaces;
            }),
        },
        allMyWorkspaces: {
            GET: route({ auth: "required" }, async ({ user }) => {
                // SECURITY: Strict super-admin authorization check
                if (!isSuperAdmin(user)) {
                    logger.warn("Unauthorized super-admin access attempt", {
                        userEmail: user.email,
                        userId: user.id,
                        endpoint: "getAllMyWorkspaces",
                        timestamp: new Date().toISOString(),
                    });

                    throw new ApiError({
                        status: 403,
                        message:
                            "Access denied. Super-admin privileges required.",
                    });
                }

                logger.info("Super-admin workspace access", {
                    userEmail: user.email,
                    endpoint: "getAllMyWorkspaces",
                    timestamp: new Date().toISOString(),
                });

                return db.getAllMyWorkspacesForSuperAdmin();
            }),
        },
        switchWorkspace: {
            PUT: route(
                { auth: "required", body: switchUserWorkspaceBody },
                async ({ user, body }) => {
                    // SECURITY: Strict super-admin authorization check
                    if (!isSuperAdmin(user)) {
                        logger.warn("Unauthorized super-admin access attempt", {
                            userEmail: user.email,
                            userId: user.id,
                            endpoint: "switchWorkspace",
                            targetWorkspaceId: body.id,
                            timestamp: new Date().toISOString(),
                        });

                        throw new ApiError({
                            status: 403,
                            message:
                                "Access denied. Super-admin privileges required.",
                        });
                    }

                    // Verify the workspace exists before switching
                    const workspace = await db.getWorkspace(body.id);
                    if (!workspace) {
                        throw new ApiError({
                            status: 404,
                            message: "Workspace not found",
                        });
                    }

                    logger.info("Super-admin workspace switch", {
                        userEmail: user.email,
                        fromWorkspaceId:
                            user.app_metadata?.current_workspace_id,
                        toWorkspaceId: body.id,
                        toWorkspaceName: workspace.name,
                        timestamp: new Date().toISOString(),
                    });

                    return controller.switchUserWorkspace(
                        user.id,
                        body.id,
                        true,
                    );
                },
            ),
        },
        workspaceOwnership: {
            GET: route({ auth: "required" }, async ({ user, workspace }) => {
                // SECURITY: Strict super-admin authorization check
                if (!isSuperAdmin(user)) {
                    logger.warn("Unauthorized super-admin access attempt", {
                        userEmail: user.email,
                        userId: user.id,
                        endpoint: "workspaceOwnership",
                        timestamp: new Date().toISOString(),
                    });

                    throw new ApiError({
                        status: 403,
                        message:
                            "Access denied. Super-admin privileges required.",
                    });
                }

                // Get the workspace owner information
                const workspaceOwner = await db.getAllWorkspaceOwners(
                    workspace.id,
                );

                // Check if the super-admin is viewing their own workspace
                const isViewingOwnWorkspace = workspaceOwner.allOwners.some(
                    (owner) => owner.email === user.email,
                );

                // Get the super-admin's own workspace(s)
                const superAdminWorkspaces = await db.getAllWorkspacesForUser(
                    user.id,
                );

                logger.info("Super-admin workspace ownership check", {
                    userEmail: user.email,
                    currentWorkspaceId: workspace.id,
                    currentWorkspaceName: workspace.name,
                    currentWorkspaceOwner: workspaceOwner.email,
                    isViewingOwnWorkspace,
                    timestamp: new Date().toISOString(),
                });

                return {
                    isViewingOwnWorkspace,
                    currentWorkspace: {
                        id: workspace.id,
                        name: workspace.name,
                        owner: {
                            email: workspaceOwner.email,
                        },
                        allOwners: workspaceOwner.allOwners,
                    },
                    superAdminWorkspaces,
                };
            }),
        },
    },
};

export const invitation = {
    POST: route(
        {
            auth: "required",
            body: inviteUserToWorkspace,
        },
        async ({ user, body, workspace, role }) => {
            assertHasHigherRoleThan({
                currentUserRole: role,
                otherUserRole: body.role,
            });
            const subscription =
                await getActiveSubscriptionForWorkspace(workspace);
            await assertCanCreatePeople(subscription);

            return controller.inviteUserToWorkspace(user, workspace, body);
        },
    ),

    GET: route({ auth: "required" }, async ({ workspace }) => {
        return db.getAllInvitationsForWorkspace(workspace.id);
    }),

    DELETE: route<never, "invitationId">(
        { auth: "required" },
        async ({ user, params, workspace, role }) => {
            const { invitationId } = params;
            const invitation = await db.getInvitation(
                workspace.id,
                invitationId,
            );
            if (!invitation) {
                throw new ApiError({
                    status: 404,
                    message: "Invitation not found",
                });
            }

            assertHasHigherRoleThan({
                currentUserRole: role,
                otherUserRole: invitation.role,
            });

            return db.deleteInvitation(user, invitationId);
        },
    ),
    PATCH: route<typeof updateInvitationBody, "invitationId">(
        {
            auth: "required",
            body: updateInvitationBody,
        },
        async ({ body, params, role, workspace }) => {
            const { invitationId } = params;
            const invitation = await db.getInvitation(
                workspace.id,
                invitationId,
            );
            if (!invitation) {
                throw new ApiError({
                    status: 404,
                    message: "Invitation not found",
                });
            }
            assertHasHigherRoleThan({
                currentUserRole: role,
                otherUserRole: invitation.role,
            });
            return db.updateInvitation({
                id: invitation.id,
                role: body.role,
            });
        },
    ),

    resend: {
        POST: route<never, "invitationId">(
            { auth: "required", roles: ["Owner", "Manager"] },
            async ({ params, workspace, user }) => {
                const { invitationId } = params;

                const invitation = await db.getInvitation(
                    workspace.id,
                    invitationId,
                );

                if (!invitation) {
                    throw new ApiError({
                        status: 404,
                        message: "Invitation not found",
                    });
                }

                return controller.resendInvitation(invitation, user);
            },
        ),
    },
};

export const joinWorkspace = {
    POST: route({ auth: "required" }, async ({ user }, { nextUrl }) => {
        const searchParams = nextUrl.searchParams;

        const parsed = invitationTokenParam.safeParse({
            token: searchParams.get("token"),
        });
        if (parsed.error) {
            throw parsed.error;
        }

        return controller.addUserToWorkspaceByInvite(user, parsed.data.token);
    }),
};
