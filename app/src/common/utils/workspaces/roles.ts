import { ApiError } from "@/common/models/api/ApiError";
import { workspaceRole, WorkspaceRole } from "@reachpilot-ai/db";

/**
 * Checks if the current user has higher role than the other user
 *
 * The higher role is defined as e.g Owner > Manager > Viewer
 *
 * If two roles are equal, that will return `true`
 */
export function userHasHigherRoleThan({
    currentUserRole,
    otherUserRole,
}: {
    currentUserRole: WorkspaceRole;
    otherUserRole: WorkspaceRole;
}) {
    if (
        currentUserRole === workspaceRole.Values.Owner ||
        currentUserRole === otherUserRole
    ) {
        return true;
    }

    if (currentUserRole === workspaceRole.Values.Manager) {
        return otherUserRole !== workspaceRole.Values.Owner;
    }

    if (currentUserRole === workspaceRole.Values.Viewer) {
        return (
            otherUserRole !== workspaceRole.Values.Owner &&
            otherUserRole !== workspaceRole.Values.Manager
        );
    }

    throw new Error("Invalid workspace role");
}

export function getLowerRolesThan(currentUserRole: WorkspaceRole) {
    if (currentUserRole === workspaceRole.Values.Owner) {
        return [
            workspaceRole.Values.Owner,
            workspaceRole.Values.Manager,
            workspaceRole.Values.Viewer,
        ];
    }

    if (currentUserRole === workspaceRole.Values.Manager) {
        return [workspaceRole.Values.Manager, workspaceRole.Values.Viewer];
    }

    if (currentUserRole === workspaceRole.Values.Viewer) {
        return [workspaceRole.Values.Viewer];
    }

    throw new Error("Invalid role provided");
}

/**
 * Throws an error if the current user does not have higher role than the other user
 */
export function assertHasHigherRoleThan({
    currentUserRole,
    otherUserRole,
}: {
    currentUserRole: WorkspaceRole;
    otherUserRole: WorkspaceRole;
}) {
    if (userHasHigherRoleThan({ currentUserRole, otherUserRole })) {
        return;
    }

    throw new ApiError({
        status: 403,
        message: "You do not have sufficient rights to perform this action",
    });
}
