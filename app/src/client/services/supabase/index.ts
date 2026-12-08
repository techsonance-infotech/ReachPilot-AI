import { createBrowserClient } from "@supabase/ssr";
import { SupabaseClientOptions } from "@supabase/supabase-js";
import { Database } from "@reachpilot-ai/db";

function getEnvironmentVariables() {
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    return {
        SUPABASE_URL: SUPABASE_URL as string,
        SUPABASE_ANON_KEY: SUPABASE_ANON_KEY as string,
    };
}

export const createSupabaseClient = (
    options?: SupabaseClientOptions<"public">,
) => {
    const { SUPABASE_URL, SUPABASE_ANON_KEY } = getEnvironmentVariables();

    return createBrowserClient<Database>(
        SUPABASE_URL as string,
        SUPABASE_ANON_KEY as string,
        options,
    );
};
