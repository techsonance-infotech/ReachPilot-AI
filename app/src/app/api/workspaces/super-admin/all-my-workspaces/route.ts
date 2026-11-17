import { workspace } from "@/server/components/workspaces/router";

// SECURITY: This endpoint provides privileged access to ALL workspaces with member counts
// Only super-admins should be able to access this endpoint
export const GET = workspace.superAdmin.allMyWorkspaces.GET;
