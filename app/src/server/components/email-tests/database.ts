import log from "@/client/utils/log";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { Database } from "@reachpilot-ai/db";

export const addTestEmail = async (
    testEmail: Database["public"]["Tables"]["email_tests"]["Insert"],
) => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("email_tests")
        .insert(testEmail);

    if (error) {
        log.error("Error inserting email test", {
            error,
        });

        throw error;
    }

    return data;
};
