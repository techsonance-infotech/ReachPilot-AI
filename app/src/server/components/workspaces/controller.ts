import {
    addInvitedUserToWorkspace,
    addUserToWorkspace,
    createWorkspaceByUserId,
    getInvitationByToken,
    insertInvitation,
    updateCurrentWorkspaceForUser,
    updateInvitation,
    updateWorkspaceUser,
    userHasAccessToWorkspace,
    getUserWorkspace,
    deleteWorkspaceUser,
    getWorkspace,
} from "./database";
import { randomBytes } from "crypto";
import {
    InvitationInsert,
    InvitationRow,
    WorkspaceInsert,
    workspaceRole,
    WorkspaceRole,
    WorkspaceRow,
    WorkspaceUserInsert,
    WorkspaceUserRowWithRelationships,
} from "@reachpilot-ai/db";
import log from "@/server/utils/log";
import { User } from "@supabase/supabase-js";
import { ApiError } from "@/common/models/api/ApiError";
import { sendEmail } from "@/server/services/mailgun";
import appConfig from "@/config";
import config from "@/server/config";
import { UpdateWorkspaceUserBody } from "@/common/models/api/workspaces/crud";
import {
    InvitationTokenParam,
    InviteUserToWorkspace,
} from "@/common/models/api/invitations/crud";
import dayjs from "dayjs";
import { getUserById } from "@/server/services/supabase";
import { assertHasHigherRoleThan } from "@/common/utils/workspaces/roles";

export const createWorkspaceforUser = async (
    user: User,
    workspace: WorkspaceInsert,
) => {
    log.debug("Creating workspace for user in database", { workspace, user });

    const createdWorkspace = await createWorkspaceByUserId(user.id, workspace);

    log.debug(`Adding user to the workspace ${createdWorkspace.name}`);

    await addUserToWorkspace(
        user.id,
        createdWorkspace.id,
        workspaceRole.Enum.Owner,
    );

    return createdWorkspace;
};

export async function inviteUserToWorkspace(
    user: User,
    workspace: WorkspaceRow,
    workspaceInvitation: InviteUserToWorkspace,
) {
    const createdWorkspaceInvitation = await createInvitationForWorkspace(
        user,
        {
            email: workspaceInvitation.email,
            role: workspaceInvitation.role,
            inviter_id: user.id,
            workspace_id: workspace.id,
        },
    );

    await sendInvitationEmail(createdWorkspaceInvitation);

    return createdWorkspaceInvitation;
}

export async function sendInvitationEmail(
    workspaceInvitation: InvitationInsert,
) {
    const signinUrl = `${config.app.URL}/signin`;
    const registerUrl = `${config.app.URL}/register`;

    // Format the expiration date for display
    const expiresAt = workspaceInvitation.expires_at
        ? new Date(workspaceInvitation.expires_at).toLocaleString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
              timeZoneName: "short",
          })
        : null;

    try {
        const sentEmail = await sendEmail({
            subject: `${appConfig.appName} - You've been invited to join a workspace`,
            to: workspaceInvitation.email,
            text: `You've been invited to join a workspace on ${appConfig.appName}!

Your invitation code is: ${workspaceInvitation.token}
${expiresAt ? `This invitation expires on: ${expiresAt}` : ""}

To accept and join this workspace, please do the following:
1. Create your ${appConfig.appName} account at: ${registerUrl}
2. Once you've created your account, sign into the app at: ${signinUrl}
3. Once you're signed into the app, click on the "Workspace menu" near the top left corner (1)
4. Click the "Join Other's Workspace" button (2)
5. In the pop-up window, enter the invitation code (3): ${workspaceInvitation.token}
6. Click "Join" (4)`,
            html: `<h2>You've been invited to join a workspace on ${appConfig.appName}!</h2>
            
            <div style="text-align: center; margin: 30px 0;">
                <p style="margin: 0 0 15px 0; font-size: 16px; color: #333;">Your invitation code is:</p>
                <div style="font-size: 24px; font-weight: bold; font-family: 'Courier New', monospace; color: #333; background: #f8f9fa; padding: 12px 20px; border-radius: 6px; display: inline-block; border: 1px solid #e9ecef;">${workspaceInvitation.token}</div>
                ${expiresAt ? `<p style="margin: 20px 0 0 0; color: #dc3545; font-size: 14px;">⏰ This invitation expires on: ${expiresAt}</p>` : ""}
            </div>
            
            <p>To accept and join this workspace, please do the following:</p>
            <ol>
                <li>Create your ReachPilot-AI account at: <a href="${registerUrl}">${registerUrl}</a></li>
                <li>Once you've created your account, sign into the app at: <a href="${signinUrl}">${signinUrl}</a></li>
                <li>Once you're signed into the app, click on the "Workspace menu" in the top-left corner (1)</li>
                <li>Click the "Join Other's Workspace" button (2)</li>
                <li>In the pop-up window, enter the invitation code (3): <strong style="font-size: 18px; color: #007bff;">${workspaceInvitation.token}</strong></li>
                <li>Click "Join" (4)</li>
            </ol>
            <img src="${config.app.URL}/images/instructions/join_workspace.jpg" alt="Instructions to join workspace" style="width: 100%; max-width: 600px;">`,
        });

        log.debug({
            message: `Invitation email sent to ${workspaceInvitation.email}`,
            workspaceId: workspaceInvitation.workspace_id,
            workspaceInvitationToken: workspaceInvitation.token,
            sentEmail,
        });

        return sentEmail;
    } catch (error) {
        log.error({
            message: `Error sending invitation email to ${workspaceInvitation.email}`,
            workspaceId: workspaceInvitation.workspace_id,
            error,
        });

        throw new ApiError({
            status: 500,
            message: `Error sending invitation email to ${workspaceInvitation.email}`,
        });
    }
}

const generateInvitationToken = async (length: number): Promise<string> => {
    const token = randomBytes(length).toString("hex");
    const existingToken = await getInvitationByToken(token);
    if (existingToken) {
        return generateInvitationToken(length);
    }
    return token;
};

export const createInvitationForWorkspace = async (
    user: User,
    workspaceInvitation: Omit<InvitationInsert, "token">,
) => {
    log.debug("Creating invitation for workspace", {
        user,
        workspaceInvitation,
    });
    const workspaceId = workspaceInvitation.workspace_id;

    const doesUserHaveAccessToWorkspace = await userHasAccessToWorkspace(
        user,
        workspaceId,
    );

    if (!doesUserHaveAccessToWorkspace) {
        throw new ApiError({
            status: 403,
            message: "You do not have access to this workspace",
        });
    }

    const invitationToken = await generateInvitationToken(5);

    const result = await insertInvitation({
        inviter_id: user.id,
        email: workspaceInvitation.email,
        token: invitationToken,
        workspace_id: workspaceId,
        role: workspaceInvitation.role,
    });

    // Note: No longer need to add to user_app_access_permissions -
    // access is now validated by business email domain check during OAuth/registration

    return result;
};

export const joinInvitedWorkspace = async (
    user: User,
    workspaceUserInsert: WorkspaceUserInsert,
    searchParam: InvitationTokenParam,
) => {
    const isUserAlreadyInWorkspace = await userHasAccessToWorkspace(
        user,
        workspaceUserInsert.workspace_id,
    );
    if (!isUserAlreadyInWorkspace) {
        throw new ApiError({
            status: 409,
            message: "User is already in this workspace",
        });
    }

    log.debug({
        message: `Adding Invited user to the workspace ${workspaceUserInsert.workspace_id}`,
    });
    const updateWorkspaceUser = await addInvitedUserToWorkspace(user.id, {
        workspace_id: workspaceUserInsert.workspace_id,
        role: workspaceUserInsert.role,
    });
    if (updateWorkspaceUser) {
        log.debug({
            message: "Update Invitation after joining workspace",
        });

        const invitation = await getInvitationByToken(searchParam.token);

        if (!invitation) {
            throw new ApiError({
                status: 400,
                message: "Invalid or expired token",
            });
        }
        const updatedInvitation = await updateInvitation({
            id: invitation.id,
            accepted: true,
        });

        return updatedInvitation;
    }
};

export const switchUserWorkspace = async (
    userId: string,
    workspaceId: string,
    bypassAccessCheck: boolean = false,
) => {
    if (!bypassAccessCheck) {
        const checkUserRole = await userHasAccessToWorkspace(
            userId,
            workspaceId,
        );

        if (!checkUserRole) {
            throw new ApiError({
                status: 403,
                message: "User not associated with this workspace",
            });
        }
    }

    const switchWorkspace = await updateCurrentWorkspaceForUser(
        userId,
        workspaceId,
    );

    return {
        updated_workspace_id: switchWorkspace,
    };
};

export const updateUserInWorkspace = async (
    workspaceId: string,
    userId: string,
    currentUserRole: WorkspaceRole,
    userWorkspaceBody: UpdateWorkspaceUserBody,
): Promise<WorkspaceUserRowWithRelationships> => {
    const userWorkspace = await getUserWorkspace(userId, workspaceId);
    if (!userWorkspace) {
        throw new ApiError({
            status: 404,
            message: "User not associated with this workspace",
        });
    }

    assertHasHigherRoleThan({
        currentUserRole,
        otherUserRole: userWorkspace.role,
    });

    const updatedUserWorkspace = await updateWorkspaceUser({
        workspace_id: workspaceId,
        user_id: userId,
        role: userWorkspaceBody.role,
    });

    const user = await getUserById(userId);

    return {
        ...updatedUserWorkspace,
        user,
    };
};

export async function addUserToWorkspaceByInvite(
    user: User,
    invitationToken: string,
) {
    const invitation = await getInvitationByToken(invitationToken);

    if (!invitation) {
        throw new ApiError({
            status: 400,
            message: "Invalid or expired invitation code.",
        });
    }
    const userWorkspace = await getUserWorkspace(user, invitation.workspace_id);

    if (userWorkspace) {
        throw new ApiError({
            status: 400,
            message: "You are already a member of this workspace.",
        });
    }

    if (new Date(invitation.expires_at) <= new Date()) {
        throw new ApiError({
            status: 400,
            message:
                "This invitation code has expired. Please ask the workspace owner to invite you again and use the new code.",
        });
    }

    if (invitation.accepted) {
        throw new ApiError({
            status: 400,
            message:
                "This invitation code has already been used. Please ask the workspace owner to invite you again and use the new code.",
        });
    }

    if (invitation.email !== user.email) {
        throw new ApiError({
            status: 400,
            message:
                "Invalid invitation code. Have you used the correct email to register to ReachPilot-AI? Please ask the workspace owner to invite you again and use the new code.",
        });
    }

    await addUserToWorkspace(user.id, invitation.workspace_id, invitation.role);

    await updateInvitation({ id: invitation.id, accepted: true });

    const workspace = await getWorkspace(invitation.workspace_id);

    if (!workspace) {
        throw new ApiError({
            status: 500,
            message: "Workspace not found",
        });
    }

    return workspace;
}

export async function resendInvitation(invitation: InvitationRow, _user: User) {
    // Generate a completely new invitation token
    const newInvitationToken = await generateInvitationToken(5);

    // Update the existing invitation with new token and expiry date
    const updatedInvitation = await updateInvitation({
        id: invitation.id,
        token: newInvitationToken,
        expires_at: dayjs().add(7, "days").toISOString(),
        accepted: false, // Reset accepted status
    });

    // Send email with the new invitation
    await sendInvitationEmail(updatedInvitation);

    return updatedInvitation;
}

export async function removeAccessToWorkspaceFromUser(
    memberId: string,
    currentUserRole: WorkspaceRole,
    workspaceId: string,
) {
    const userWorkspace = await getUserWorkspace(memberId, workspaceId);

    if (!userWorkspace) {
        throw new ApiError({
            status: 404,
            message: "User not associated with this workspace",
        });
    }

    const workspace = await getWorkspace(workspaceId);

    if (userWorkspace.role === workspace?.owner_id) {
        throw new ApiError({
            status: 403,
            message: "You may not remove the creator of the workspace",
        });
    }

    if (workspace?.owner_id === memberId) {
        throw new ApiError({
            status: 403,
            message: "Cannot leave yourself from a workspace",
        });
    }

    assertHasHigherRoleThan({
        currentUserRole,
        otherUserRole: userWorkspace.role,
    });

    return deleteWorkspaceUser(memberId, workspaceId);
}
