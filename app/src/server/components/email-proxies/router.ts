import { route } from "@/server/utils/routes";
import { getEmailProxiesForWorkspace } from "./database";

export const emailProxies = {
    GET: route({ auth: "required" }, async function ({ workspace }) {
        return getEmailProxiesForWorkspace(workspace.id);
    }),
};
