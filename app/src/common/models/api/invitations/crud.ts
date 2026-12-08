import { workspaceRole } from "@reachpilot-ai/db";
import { invitationUpdate } from "@reachpilot-ai/db";
import { z } from "zod";

export const inviteUserToWorkspace = z.object({
    email: z.string(),
    role: workspaceRole,
});

export type InviteUserToWorkspace = z.infer<typeof inviteUserToWorkspace>;

export const updateInvitationBody = invitationUpdate
    .pick({
        role: true,
    })
    .required();

export type UpdateInvitationBody = z.infer<typeof updateInvitationBody>;

export const invitationTokenParam = z.object({
    token: z.string(),
});

export type InvitationTokenParam = z.infer<typeof invitationTokenParam>;
