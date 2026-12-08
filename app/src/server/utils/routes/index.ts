import { User } from "@supabase/supabase-js";
import { z } from "zod";
import log from "@/server/utils/log";
import { NextRequest, NextResponse } from "next/server";
import {
    createSupabaseServerClient,
    createSupabaseServiceClient,
} from "@/server/services/supabase";
import { ApiError } from "@/common/models/api/ApiError";
import { WorkspaceRole, WorkspaceRow } from "@reachpilot-ai/db";
import { verifyApiKey } from "@/server/middleware/auth";
import { isSuperAdmin } from "@/server/utils/super-admin";

export interface RouteConfig<
    B extends z.ZodType,
    S extends z.ZodType | undefined = undefined,
> {
    auth?: "required" | "optional";
    apiKey?: boolean;
    body?: B;
    response?: z.ZodType;
    // Determines the roles required to access the route
    roles?: WorkspaceRole[];
    // Optional Zod schema for search params
    searchParams?: S;
}

type OptionalAuth<
    B extends z.ZodType,
    S extends z.ZodType | undefined,
> = RouteConfig<B, S> & {
    auth: "optional";
};

type RequiresAuth<
    B extends z.ZodType,
    S extends z.ZodType | undefined,
> = RouteConfig<B, S> & {
    auth: "required";
};

type RequiresBody<
    B extends z.ZodType,
    S extends z.ZodType | undefined,
> = RouteConfig<B, S> & {
    body: B;
};

type OptionalAuthRequiredBody<
    B extends z.ZodType,
    S extends z.ZodType | undefined,
> = OptionalAuth<B, S> & RequiresBody<B, S>;

type RequiresAuthAndBody<
    B extends z.ZodType,
    S extends z.ZodType | undefined,
> = RequiresAuth<B, S> & RequiresBody<B, S>;

type OptionalUser<Params extends string, SearchParams> = {
    user: User | null;
    workspace: WorkspaceRow | null;
    role: WorkspaceRole | null;
    params: Record<Params, string>;
    searchParams: SearchParams;
};

type WithUser<Params extends string, SearchParams extends string> = {
    user: User;
    workspace: WorkspaceRow;
    role: WorkspaceRole;
    params: Record<Params, string>;
    searchParams: Record<SearchParams, string>;
};

type WithBody<B extends z.ZodType, Params extends string, SearchParams> = {
    body: z.infer<B>;
    params: Record<Params, string>;
    searchParams: SearchParams;
};
type WithParams<Params extends string, SearchParams> = {
    params: Record<Params, string>;
    searchParams: SearchParams;
};

type OptionalUserWithBody<
    B extends z.ZodType,
    Params extends string,
    SearchParams,
> = OptionalUser<Params, SearchParams> & WithBody<B, Params, SearchParams>;

type WithUserAndBody<
    B extends z.ZodType,
    Params extends string,
    SearchParams extends string,
> = WithUser<Params, SearchParams> & WithBody<B, Params, SearchParams>;

export type RouteHandlerResponse = Promise<unknown | NextResponse>;

type NextRoute<Params extends string> = (
    req: NextRequest,
    params: { params: Promise<Record<Params, string>> },
) => Promise<NextResponse>;

export function route<Params extends string = never, SearchParams = undefined>(
    config: Record<string, never>,
    handler: (
        options: WithParams<Params, SearchParams>,
        req: NextRequest,
    ) => RouteHandlerResponse,
): NextRoute<Params>;
export function route<
    B extends z.ZodType,
    Params extends string = never,
    SearchParams extends string = never,
>(
    config: RequiresAuthAndBody<B, z.ZodType | undefined>,
    handler: (
        options: WithUserAndBody<B, Params, SearchParams>,
        req: NextRequest,
    ) => RouteHandlerResponse,
): NextRoute<Params>;
export function route<
    B extends z.ZodType,
    Params extends string = never,
    SearchParams extends string = never,
>(
    config: RequiresAuth<B, z.ZodType | undefined>,
    handler: (
        options: WithUser<Params, SearchParams>,
        req: NextRequest,
    ) => RouteHandlerResponse,
): NextRoute<Params>;
export function route<
    B extends z.ZodType,
    Params extends string = never,
    SearchParams = undefined,
>(
    config: OptionalAuthRequiredBody<B, z.ZodType | undefined>,
    handler: (
        options: OptionalUserWithBody<B, Params, SearchParams>,
        req: NextRequest,
    ) => RouteHandlerResponse,
): NextRoute<Params>;
export function route<
    B extends z.ZodType,
    Params extends string = never,
    SearchParams = undefined,
>(
    config: RequiresBody<B, z.ZodType | undefined>,
    handler: (
        options: WithBody<B, Params, SearchParams>,
        req: NextRequest,
    ) => RouteHandlerResponse,
): NextRoute<Params>;
export function route<
    B extends z.ZodType,
    Params extends string = never,
    SearchParams = undefined,
>(
    config: RouteConfig<B, z.ZodType | undefined>,
    handler: (
        options: { user: null; body: null; searchParams: SearchParams },
        req: NextRequest,
    ) => RouteHandlerResponse,
): NextRoute<Params>;
export function route<
    B extends z.ZodType,
    Params extends string = never,
    SearchParams = undefined,
>(
    config: RouteConfig<B, z.ZodType | undefined>,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    handler: (options: any, req: NextRequest) => RouteHandlerResponse,
): NextRoute<Params> {
    return async (req, ctx) => {
        const params = await ctx.params;

        let body: z.infer<B> | null = null;
        let user: User | null = null;
        let workspace: WorkspaceRow | null = null;
        let role: WorkspaceRole | null = null;
        let searchParams: SearchParams | null = null;

        if (config.apiKey) {
            const authError = await verifyApiKey(req);
            if (authError) {
                return authError;
            }
        }

        if (typeof config.body === "object") {
            try {
                const reqBody = await req.json();
                const { success, data, error } = config.body.safeParse(reqBody);

                if (!success) {
                    log.error(`Zod error parsing body for route ${req.url}`, {
                        zodError: error,
                        url: req.url,
                        body: req.body,
                    });

                    return NextResponse.json(
                        {
                            errors: error.errors,
                        },
                        { status: 400 },
                    );
                }

                body = data;
            } catch (error) {
                if (error instanceof SyntaxError) {
                    return NextResponse.json(
                        {
                            error: "Invalid or empty request body",
                        },
                        { status: 400 },
                    );
                }

                return NextResponse.json(
                    {
                        error: error,
                    },
                    { status: 400 },
                );
            }
        }

        if (typeof config.searchParams === "object") {
            const query = Object.fromEntries(
                req.nextUrl.searchParams.entries(),
            );
            const { success, data, error } =
                config.searchParams.safeParse(query);

            if (!success) {
                log.error(
                    `Zod error parsing search params for route ${req.url}`,
                    {
                        zodError: error,
                        url: req.url,
                        searchParams: query,
                    },
                );

                return NextResponse.json(
                    {
                        errors: error.errors,
                    },
                    { status: 400 },
                );
            }

            searchParams = data;

            log.debug(`Parsed searchParams for route: ${req.url}`, {
                searchParams,
                url: req.url,
            });
        }

        if (typeof config.auth === "string") {
            const supabase = await createSupabaseServerClient();
            const supabaseAdmin = createSupabaseServiceClient();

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
                const isUserSuperAdmin = isSuperAdmin(user);
                const currentUserWorkspaceId = (user.app_metadata
                    .current_workspace_id ??
                    ("workspaceId" in params ? params?.workspaceId : null)) as
                    | string
                    | null;

                if (!currentUserWorkspaceId) {
                    // For super admins, try to auto-recover by setting them to their default workspace
                    if (isUserSuperAdmin) {
                        // TODO: Could implement auto-recovery here, but for now just allow the request
                        // Super admins should be able to access the app even without a valid workspace
                        log.warn(
                            "Super admin has no current workspace, allowing access",
                            {
                                userEmail: user.email,
                                userId: user.id,
                            },
                        );
                    } else {
                        return NextResponse.json(
                            {
                                message:
                                    "No workspace selected or no access to workspace",
                            },
                            { status: 403 },
                        );
                    }
                }

                if (isUserSuperAdmin) {
                    // Super-admin can access any workspace without being a member
                    // Use admin client to bypass RLS policies
                    if (currentUserWorkspaceId) {
                        const { data: anyWorkspace, error: workspaceError } =
                            await supabaseAdmin
                                .from("workspaces")
                                .select("*")
                                .eq("id", currentUserWorkspaceId)
                                .maybeSingle();

                        if (workspaceError) {
                            return NextResponse.json(
                                { message: workspaceError },
                                { status: 500 },
                            );
                        }

                        if (!anyWorkspace) {
                            return NextResponse.json(
                                {
                                    message: "Workspace not found",
                                },
                                { status: 404 },
                            );
                        }

                        workspace = anyWorkspace;
                        role = "Owner"; // Grant super-admin Owner privileges
                    } else {
                        // Super admin has no workspace - allow access but workspace will be null
                        // This allows super admin endpoints to work even without a workspace context
                        workspace = null;
                        role = "Owner";
                    }
                } else {
                    // Normal user - check workspace membership
                    // At this point, currentUserWorkspaceId should not be null for normal users
                    // because we would have returned early with 403 error above
                    if (!currentUserWorkspaceId) {
                        return NextResponse.json(
                            {
                                message:
                                    "No workspace selected or no access to workspace",
                            },
                            { status: 403 },
                        );
                    }

                    const { data: userWorkspace, error: workspaceError } =
                        await supabase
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
                                message:
                                    "No workspace selected or no access to workspace",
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
                }

                if (
                    config.roles !== undefined &&
                    !config.roles.includes(role) &&
                    !isUserSuperAdmin
                ) {
                    return NextResponse.json(
                        {
                            message:
                                "Your role is not authorized to access this route",
                        },
                        { status: 403 },
                    );
                }
            }
        }

        try {
            log.debug(`Handling route: ${req.method} ${req.url}`, {
                url: `${req.method} ${req.url}`,
                user_id: user?.id,
                workspace: workspace?.id,
                role,
                body,
                searchParams,
            });

            const result = await handler(
                {
                    user,
                    workspace,
                    role,
                    body,
                    params,
                    searchParams,
                },
                req,
            );

            if (result instanceof NextResponse) {
                return result;
            }

            if (typeof config.response === "object") {
                return NextResponse.json(result, { status: 200 });
            }

            return NextResponse.json(
                result === undefined ? { success: true } : result,
                {
                    status: 200,
                },
            );
        } catch (e) {
            if (
                !(e instanceof ApiError) ||
                (e instanceof ApiError && e.status >= 500)
            ) {
                log.error(`Error handling route: ${req.method} ${req.url}`, {
                    url: `${req.method} ${req.url}`,
                    body,
                    user_id: user?.id,
                    workspace: workspace?.id,
                    role,
                    error: e,
                    searchParams,
                });
            } else {
                log.warn(`Error handling route: ${req.method} ${req.url}`, {
                    url: `${req.method} ${req.url}`,
                    body,
                    user_id: user?.id,
                    workspace: workspace?.id,
                    role,
                    error: e,
                    searchParams,
                });
            }

            const isApiError = e instanceof ApiError;
            const knownError: ApiError | null = isApiError ? (e as ApiError) : null;
            const status = isApiError && knownError?.status ? knownError.status : 500;
            const message = isApiError
                ? (knownError?.message ?? null)
                : e instanceof Error
                  ? e.message
                  : "Internal Server Error";
            const validationErrors = isApiError
                ? (knownError?.validationErrors ?? null)
                : null;
            let errors: Error[] = [];

            if (isApiError && knownError && Array.isArray(knownError.errors)) {
                errors = knownError.errors;
            } else if (isApiError && knownError && knownError.error) {
                errors = [knownError.error];
            } else if (message) {
                errors = [new Error(message)];
            }

            return NextResponse.json(
                { errors, message, validationErrors },
                { status },
            );
        }
    };
}
