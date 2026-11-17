import { workspaceRole } from "./enums";
import { z } from "zod";

export const invitationRow = z.object({
    id: z.string(),
    token: z.string(),
    workspace_id: z.string(),
    inviter_id: z.string(),
    email: z.string(),
    created_at: z.string(),
    expires_at: z.string(),
    accepted: z.boolean(),
    role: workspaceRole,
});

export const invitationInsert = invitationRow.partial({
    id: true,
    created_at: true,
    expires_at: true,
    accepted: true,
});
export const invitationUpdate = invitationRow.partial();

export type InvitationRow = z.infer<typeof invitationRow>;
export type InvitationInsert = z.infer<typeof invitationInsert>;
export type InvitationUpdate = z.infer<typeof invitationUpdate>;
