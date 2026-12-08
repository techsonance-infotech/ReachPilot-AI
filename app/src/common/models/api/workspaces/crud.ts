import { workspaceRole } from "@reachpilot-ai/db";
import { workspaceUpdate } from "@reachpilot-ai/db";
import { z } from "zod";

export const updateWorkspaceBody = workspaceUpdate
    .pick({
        name: true,
        skipped_onboarding_steps: true,
    })
    .required({
        name: true,
    });

export type UpdateWorkspaceBody = z.infer<typeof updateWorkspaceBody>;

export const switchUserWorkspaceBody = workspaceUpdate
    .pick({
        id: true,
    })
    .required({
        id: true,
    });

export type SwitchUserWorkspaceBody = z.infer<typeof switchUserWorkspaceBody>;

export const updateWorkspaceUserBody = z.object({
    role: z.enum([
        workspaceRole.Values.Manager,
        workspaceRole.Values.Viewer,
        workspaceRole.Values.Owner,
    ]),
});
export type UpdateWorkspaceUserBody = z.infer<typeof updateWorkspaceUserBody>;

export const workspaceUserAccessUpdate = z.object({
    workspace_id: z.string(),
    memberId: z.string(),
});
export type WorkspaceUserAccessUpdate = z.infer<
    typeof workspaceUserAccessUpdate
>;
