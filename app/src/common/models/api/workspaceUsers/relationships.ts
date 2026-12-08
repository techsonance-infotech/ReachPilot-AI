import { workspaceUserRow, userRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const workspaceUserRowWithRelationships = workspaceUserRow.extend({
    user: userRow,
});

export type WorkspaceUserRowWithRelationships = z.infer<
    typeof workspaceUserRowWithRelationships
>;
