import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { WorkspaceRow } from "@reachpilot-ai/db";

export async function getWorkspaceSubscriptionForInvoices(
    workspace: WorkspaceRow,
) {
    return getActiveSubscriptionForWorkspace(workspace);
}
