import { workspaceRole } from "./enums";
import { userRow } from "./users";
import { z } from "zod";

export const workspaceUserRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    user_id: z.string(),
    role: workspaceRole,
    created_at: z.string(),
    updated_at: z.string(),
});

export const workspaceUserInsert = workspaceUserRow.partial({
    created_at: true,
    id: true,
    updated_at: true,
    user_id: true,
});

export const workspaceUserUpdate = workspaceUserRow.partial();

export type WorkspaceUserRow = z.infer<typeof workspaceUserRow>;
export type WorkspaceUserInsert = z.infer<typeof workspaceUserInsert>;
export type WorkspaceUserUpdate = z.infer<typeof workspaceUserUpdate>;

export const workspaceUserRowWithRelationships = workspaceUserRow.extend({
    user: userRow,
});

export type WorkspaceUserRowWithRelationships = z.infer<
    typeof workspaceUserRowWithRelationships
>;
