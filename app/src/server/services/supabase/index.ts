import { Database } from "@reachpilot-ai/db";
import { createServerClient } from "@supabase/ssr";
import { SupabaseClient, createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import config from "@/server/config";
import { ApiError } from "@/common/models/api/ApiError";

export async function createSupabaseServerClient() {
    const cookieStore = await cookies();

    return createServerClient<Database>(
        config.supabase.URL,
        config.supabase.ANON_KEY,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options),
                        );
                    } catch {
                        // The `setAll` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        },
    );
}

export const createSupabaseServiceClient = () => {
    return createClient<Database>(
        config.supabase.URL,
        config.supabase.SERVICE_ROLE_KEY,
    );
};

// This is also used for authentication. Returns a user if the user is authenticated using Supabase
export async function getUser(supabase: SupabaseClient) {
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) {
        return {
            error: NextResponse.json(
                { message: "Unauthenticated" },
                { status: 401 },
            ),
            user: null,
        };
    }

    return { error: null, user };
}

export async function getUserById(userId: string) {
    const supabase = createSupabaseServiceClient();

    const {
        data: { user },
        error,
    } = await supabase.auth.admin.getUserById(userId);

    if (error || !user) {
        throw new ApiError({
            status: 401,
            message: "Unauthenticated",
        });
    }

    return user;
}
