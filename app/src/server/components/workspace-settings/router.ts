import { route } from "@/server/utils/routes";
import { getWorkspaceSettings, updateWorkspaceSettings } from "./controller";
import { updateWorkspaceSettingsBody } from "@/common/models/api/workspace-settings/crud";

export const GET = route({ auth: "required" }, async ({ user, workspace }) => {
    return getWorkspaceSettings(user, workspace.id);
});

export const PATCH = route(
    {
        auth: "required",
        body: updateWorkspaceSettingsBody,
        roles: ["Owner", "Manager"],
    },
    async ({ workspace, body }) => {
        return updateWorkspaceSettings(workspace.id, body);
    },
);
