/**
 * Lots of supabase and process.env in here because Next restricts this file to "Edge" runtime, which doesn't allow
 * features that dotenv uses.
 */

import { createServerClient } from "@supabase/ssr";
import { NextRequest, NextResponse } from "next/server";

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    });

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) =>
                        request.cookies.set(name, value),
                    );
                    supabaseResponse = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options),
                    );
                },
            },
        },
    );

    // TODO: Handle if no user in protected route
    await supabase.auth.getUser();

    return supabaseResponse;
}

// The middleware is used to refresh the user's session before loading Server Component routes
export async function middleware(req: NextRequest) {
    // Check if the request is for /settings
    if (req.nextUrl.pathname.startsWith("/settings")) {
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    getAll() {
                        return req.cookies.getAll();
                    },
                    setAll() {
                        /* Not needed for this check */
                    },
                },
            },
        );

        // Get the user and check their role
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user) {
            const userId = userData.user.id;
            const currentWorkspaceId =
                userData.user.app_metadata.current_workspace_id;

            if (currentWorkspaceId) {
                // Check the user's role in the current workspace
                const { data: workspaceUser } = await supabase
                    .from("workspace_users")
                    .select("role")
                    .eq("workspace_id", currentWorkspaceId)
                    .eq("user_id", userId)
                    .maybeSingle();

                // If the user is a Viewer, prevent access to settings
                if (workspaceUser && workspaceUser.role === "Viewer") {
                    // Create URL for the access denied page
                    return NextResponse.redirect(
                        new URL("/access-denied?from=settings", req.url),
                    );
                }
            }
        }
    }

    return await updateSession(req);
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
