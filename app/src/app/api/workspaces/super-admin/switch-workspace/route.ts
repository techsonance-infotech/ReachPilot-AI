import { workspace } from "@/server/components/workspaces/router";

// SECURITY: This endpoint allows bypassing workspace access controls
// Only super-admins should be able to access this endpoint
export const PUT = workspace.superAdmin.switchWorkspace.PUT;
