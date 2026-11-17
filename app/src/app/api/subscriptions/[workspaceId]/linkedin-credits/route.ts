import { route } from "@/server/utils/routes";
import { getLinkedInCreditsForWorkspace } from "@/server/components/subscriptions/controller";

export const GET = route<never, "workspaceId">(
    {
        auth: "required",
    },
    async ({ params }) => {
        const { workspaceId } = params;
        if (!workspaceId) {
            throw new Error("Missing workspaceId");
        }

        return getLinkedInCreditsForWorkspace(workspaceId);
    },
);
