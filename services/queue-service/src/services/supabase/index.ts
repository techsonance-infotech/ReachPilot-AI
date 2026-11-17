import config from "@/config";
import { Database } from "@instasdr/db";
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient<Database>(
    config.supabase.URL,
    config.supabase.SERVICE_ROLE_KEY,
);
