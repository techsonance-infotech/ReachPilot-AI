import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { WorkspaceRow } from "@instasdr/db";

export async function getWorkspaceSubscriptionForInvoices(
    workspace: WorkspaceRow,
) {
    return getActiveSubscriptionForWorkspace(workspace);
}
