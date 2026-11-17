import { workspaceUserRow, userRow } from "@instasdr/db";
import { z } from "zod";

export const workspaceUserRowWithRelationships = workspaceUserRow.extend({
    user: userRow,
});

export type WorkspaceUserRowWithRelationships = z.infer<
    typeof workspaceUserRowWithRelationships
>;
