import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/server/services/supabase";
import { User } from "@supabase/supabase-js";
import { WorkspaceRole } from "@reachpilot-ai/db";
import { WorkspaceRow } from "@reachpilot-ai/db";
import { z } from "zod";

export interface RouteConfig<S extends z.ZodType | undefined = undefined> {
    auth?: "required" | "optional";
    // Determines the roles required to access the route
    roles?: WorkspaceRole[];
    // Optional Zod schema for search params
    searchParams?: S;
}

export const getSession = async (
    config: RouteConfig,
    params: Record<string, unknown>,
) => {
    let user: User | null = null;
    let workspace: WorkspaceRow | null = null;
    let role: WorkspaceRole | null = null;
    const supabase = await createSupabaseServerClient();

    const { data, error } = await supabase.auth.getUser();

    if (
        config.auth === "required" &&
        typeof error !== "undefined" &&
        error !== null
    ) {
        return NextResponse.json({ errors: [error] }, { status: 401 });
    }

    user = data.user;

    if (user) {
        const currentUserWorkspaceId = (user.app_metadata
            .current_workspace_id ??
            ("workspaceId" in params ? params?.workspaceId : null)) as
            | string
            | null;
        if (!currentUserWorkspaceId) {
            return NextResponse.json(
                {
                    message: "No workspace selected or no access to workspace",
                },
                { status: 403 },
            );
        }

        const { data: userWorkspace, error: workspaceError } = await supabase
            .from("workspaces")
            .select("*, workspace_users!inner(user_id, role)")
            .eq("id", currentUserWorkspaceId)
            .eq("workspace_users.user_id", user.id)
            .maybeSingle();

        if (workspaceError) {
            return NextResponse.json(
                { message: workspaceError },
                { status: 500 },
            );
        }
        if (!userWorkspace) {
            return NextResponse.json(
                {
                    message: "No workspace selected or no access to workspace",
                },
                { status: 403 },
            );
        }

        const {
            workspace_users: [{ role: wsRole }],
            ...userWs
        } = userWorkspace;
        workspace = userWs;
        role = wsRole;

        if (config.roles !== undefined && !config.roles.includes(role)) {
            return NextResponse.json(
                {
                    message: "Your role is not authorized to access this route",
                },
                { status: 403 },
            );
        }
    }

    return NextResponse.json(
        {
            user,
            workspace,
            role,
        },
        { status: 200 },
    );
};
