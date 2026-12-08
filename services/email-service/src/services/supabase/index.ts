import { createClient } from "@supabase/supabase-js";
import { Database } from "@reachpilot-ai/db";
import config from "@/config";

export const supabase = createClient<Database>(
    config.supabase.URL,
    config.supabase.SERVICE_ROLE_KEY,
);
